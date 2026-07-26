import { SCHOOL_NAME, getNotices } from './supabase.js';

const noticeList = document.querySelector('#notice-list');
const noticeStatus = document.querySelector('#notice-status');

const filters = {
    school: SCHOOL_NAME,
    classId: '',
    date: 'latest'
};

/** Convert arbitrary JSONB content into readable, safe plain text. */
function formatContent(content) {
    if (typeof content === 'string') {
        try {
            return JSON.stringify(JSON.parse(content), null, 2);
        } catch {
            return content;
        }
    }

    return JSON.stringify(content, null, 2);
}

function renderNotices(notices) {
    noticeList.replaceChildren();

    if (!notices.length) {
        noticeList.innerHTML = '<p class="notice-empty">Chưa có dặn dò phù hợp với bộ lọc này.</p>';
        return;
    }

    notices.forEach((notice) => {
        const article = document.createElement('article');
        article.className = 'notice-card';

        const title = document.createElement('h3');
        title.textContent = notice.title || 'Dặn dò chưa có tiêu đề';

        const metadata = document.createElement('p');
        metadata.className = 'notice-metadata';
        metadata.textContent = `Lớp ${notice.class_id || 'chưa xác định'} · ${new Date(notice.created_at).toLocaleString('vi-VN')}`;

        const content = document.createElement('pre');
        content.className = 'notice-content';
        content.textContent = formatContent(notice.content);

        article.append(title, metadata, content);
        noticeList.append(article);
    });
}

async function loadNotices() {
    noticeStatus.textContent = 'Đang tải dặn dò...';

    try {
        const notices = await getNotices(filters);
        renderNotices(notices);
        noticeStatus.textContent = `${notices.length} dặn dò được tìm thấy.`;
    } catch (error) {
        console.error('Unable to load notices:', error);
        noticeList.replaceChildren();
        noticeStatus.textContent = 'Không thể tải dặn dò. Vui lòng thử lại khi mạng ổn định.';
    }
}

function connectFilter(filterName, key) {
    const select = document.querySelector(`#${filterName}-filter`).closest('.custom-select');
    const triggerText = select.querySelector('.select-trigger span');

    select.querySelectorAll('[role="option"]').forEach((option) => {
        option.addEventListener('click', () => {
            filters[key] = option.dataset.value;
            triggerText.textContent = option.textContent;
            loadNotices();
        });
    });
}

connectFilter('school', 'school');
connectFilter('class', 'classId');
connectFilter('date', 'date');
loadNotices();
