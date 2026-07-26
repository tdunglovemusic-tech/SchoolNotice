import { ensureProfile, getProfile, isUsernameAvailable, supabase, updateUsername } from './supabase.js';

const onboarding = document.querySelector('#profile-onboarding');
const usernamePattern = /^[A-Za-z0-9_]{3,20}$/;

function redirectToDashboard() {
    window.setTimeout(() => {
        window.location.assign('teacher_dashboard.html');
    }, 1000);
}

function showMessage(message, isError = false) {
    const status = document.createElement('p');
    status.className = `auth-status${isError ? ' is-error' : ''}`;
    status.setAttribute('role', 'status');
    status.textContent = message;
    onboarding.replaceChildren(status);
}

function validateUsername(username) {
    if (!username) {
        return 'Tên người dùng là bắt buộc.';
    }

    if (!usernamePattern.test(username)) {
        return 'Tên người dùng gồm 3–20 ký tự: chữ cái, số hoặc dấu gạch dưới.';
    }

    return '';
}

/** Render onboarding only for profiles that have not chosen a username. */
function renderUsernameForm(user) {
    onboarding.innerHTML = `
        <h2>Hoàn tất hồ sơ</h2>
        <p class="onboarding-copy">Bạn cần chọn một tên người dùng trước khi tiếp tục.</p>
        <form id="username-form" class="username-form" novalidate>
            <label for="username">Username</label>
            <input id="username" name="username" type="text" required minlength="3" maxlength="20" pattern="[A-Za-z0-9_]+" autocomplete="username">
            <p id="username-error" class="form-error" role="alert"></p>
            <button class="oauth-button" type="submit">Lưu tên người dùng</button>
        </form>
    `;

    const form = document.querySelector('#username-form');
    const input = document.querySelector('#username');
    const error = document.querySelector('#username-error');
    const submitButton = form.querySelector('button');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const username = input.value.trim();
        const validationError = validateUsername(username);
        error.textContent = validationError;

        if (validationError) {
            return;
        }

        submitButton.disabled = true;
        error.textContent = 'Đang kiểm tra tên người dùng...';

        try {
            const available = await isUsernameAvailable(username);

            if (!available) {
                error.textContent = 'Tên người dùng đã được sử dụng.';
                submitButton.disabled = false;
                return;
            }

            await updateUsername(user, username);
            showMessage('Lưu thành công.');
            redirectToDashboard();
        } catch (requestError) {
            console.error('Username update failed:', requestError);
            error.textContent = requestError.code === '23505'
                ? 'Tên người dùng đã được sử dụng.'
                : 'Không thể lưu tên người dùng. Vui lòng thử lại.';
            submitButton.disabled = false;
        }
    });
}

async function loadOnboarding() {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        showMessage('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', true);
        return;
    }

    try {
        // This is idempotent and covers a first OAuth login still completing in another module.
        await ensureProfile(user);
        const profile = await getProfile(user.id);

        if (profile?.username?.trim()) {
            showMessage(`Xin chào, ${profile.username}`);
            redirectToDashboard();
            return;
        }

        renderUsernameForm(user);
    } catch (requestError) {
        console.error('Profile onboarding failed:', requestError);
        showMessage('Không thể tải hồ sơ. Vui lòng thử tải lại trang.', true);
    }
}

loadOnboarding();
