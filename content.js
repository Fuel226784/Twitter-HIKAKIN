const nameReplacer = "HIKAKIN";
const idReplacer = "@HIKAKIN";

function replaceNames() {
    // 1. タイムライン、ツイート詳細、通知などの名前
    const userNameContainers = document.querySelectorAll('[data-testid="User-Name"]');
    userNameContainers.forEach(container => {
        // [data-testid="User-Name"] 内のリンクを取得
        const links = container.querySelectorAll('a[role="link"]');
        links.forEach(link => {
            // URLに '/status/' が含まれるリンクは投稿時間へのリンクなので無視する
            if (!link.href.includes('/status/')) {
                replaceTextAndRemoveEmojis(link);
            }
        });
    });

    // 2. プロフィール画面のヘッダーの大きな名前
    const profileNameContainers = document.querySelectorAll('[data-testid="UserName"]');
    profileNameContainers.forEach(container => {
        replaceTextAndRemoveEmojis(container);
    });

    // 3. おすすめユーザー、検索結果、フォロワーリストなど
    const userCells = document.querySelectorAll('[data-testid="UserCell"]');
    userCells.forEach(cell => {
        const spans = Array.from(cell.querySelectorAll('span')).filter(s => s.children.length === 0 && s.textContent.trim() !== '');
        for (let span of spans) {
            const text = span.textContent.trim();
            // @（ユーザーID）の処理
            if (text.includes('@')) {
                if (span.textContent !== idReplacer) {
                    span.textContent = idReplacer;
                }
                break; // @が来たら名前・IDのセットは終わりとし、フォローボタン等を守る
            }
            // 名前の処理
            else if (text !== nameReplacer && text !== '·') {
                span.textContent = nameReplacer;
            }
        }
    });
}

function replaceTextAndRemoveEmojis(element) {
    // 名前によく付く絵文字画像を削除 (認証バッジ等(SVG)はそのまま残る)
    const emojis = element.querySelectorAll('img[src*="emoji"]');
    emojis.forEach(img => img.remove());

    // 子要素を持たないテキストを含むspanタグをすべて取得
    const textSpans = Array.from(element.querySelectorAll('span'))
        .filter(s => s.children.length === 0 && s.textContent.trim() !== '');

    textSpans.forEach(span => {
        const text = span.textContent.trim();

        // ユーザーID（@から始まるもの）の置換
        if (text.includes('@')) {
            if (span.textContent !== idReplacer) {
                span.textContent = idReplacer;
            }
        }
        // 中黒「·」などを除外し、名前部分を置換
        else if (text !== '·' && text !== nameReplacer) {
            span.textContent = nameReplacer;
        }
    });
}

// DOMの変更を監視して、スクロール等で新しく読み込まれたツイートも置換する
let timeout = null;
const observer = new MutationObserver(() => {
    // requestAnimationFrameで間引きしてパフォーマンス低下を防ぐ
    if (!timeout) {
        timeout = requestAnimationFrame(() => {
            replaceNames();
            timeout = null;
        });
    }
});

// body全体の変更を監視開始関数
function startObserving() {
    replaceNames(); // 初期実行
    observer.observe(document.body, { childList: true, subtree: true });
}

if (document.body) {
    startObserving();
} else {
    document.addEventListener("DOMContentLoaded", startObserving);
}
