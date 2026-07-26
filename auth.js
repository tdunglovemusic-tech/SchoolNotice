import { ensureProfile, supabase } from './supabase.js';

const authStatus = document.querySelector('#auth-status');
const providerButtons = document.querySelectorAll('[data-provider]');
let profileSetupInProgress = false;
const isLoginPage = providerButtons.length > 0;

function showStatus(message, isError = false) {
    if (!authStatus) {
        return;
    }

    authStatus.textContent = message;
    authStatus.classList.toggle('is-error', isError);
}

function setButtonsDisabled(disabled) {
    providerButtons.forEach((button) => {
        button.disabled = disabled;
    });
}

/** Start a provider redirect; a returned error is shown without breaking the page. */
async function startOAuth(provider) {
    setButtonsDisabled(true);
    showStatus('Đang chuyển đến trang đăng nhập an toàn...');

    try {
        const redirectTo = new URL('teacher_config.html', window.location.href).href;
        const { error } = await supabase.auth.signInWithOAuth({
            provider,
            options: { redirectTo }
        });

        if (error) {
            throw error;
        }
    } catch (error) {
        console.error('OAuth start failed:', error);
        showStatus('Không thể mở đăng nhập. Vui lòng kiểm tra mạng hoặc thử lại.', true);
        setButtonsDisabled(false);
    }
}

/** Ensure profile data exists after a completed OAuth redirect. */
async function completeSignIn(session) {
    if (!session?.user || profileSetupInProgress) {
        return;
    }

    profileSetupInProgress = true;
    if (isLoginPage) {
        showStatus('Đang chuẩn bị hồ sơ của bạn...');
    }

    try {
        await ensureProfile(session.user);

        if (window.location.pathname.endsWith('/teacher.html')) {
            window.location.replace(new URL('teacher_config.html', window.location.href));
            return;
        }

        if (isLoginPage) {
            showStatus('Đăng nhập thành công.');
        }
    } catch (error) {
        console.error('Profile setup failed:', error);
        showStatus('Đăng nhập thành công nhưng chưa thể chuẩn bị hồ sơ. Vui lòng thử tải lại trang.', true);
        setButtonsDisabled(false);
    } finally {
        profileSetupInProgress = false;
    }
}

providerButtons.forEach((button) => {
    button.addEventListener('click', () => startOAuth(button.dataset.provider));
});

supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        completeSignIn(session);
    }
});

// Covers an expired or cancelled redirect without throwing an uncaught error.
const { data: { session }, error: sessionError } = await supabase.auth.getSession();

if (sessionError) {
    console.error('Session check failed:', sessionError);
    showStatus('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', true);
} else if (session) {
    await completeSignIn(session);
} else if (window.location.pathname.endsWith('/teacher_config.html')) {
    const providerError = new URLSearchParams(window.location.search).get('error');
    const message = providerError
        ? 'Đăng nhập đã được hủy hoặc không thể hoàn tất. Vui lòng thử lại.'
        : 'Bạn cần đăng nhập để tiếp tục cấu hình giáo viên.';
    showStatus(message, true);
}
