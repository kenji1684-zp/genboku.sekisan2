// フェンスタイプごとの仮の材料単価（円／m）
// ※実際の単価はお使いのメーカーに合わせて書き換えてください
const UNIT_PRICE_MATERIAL = {
    standard: 5000,
    high: 8000,
    wire: 3500
};

// 柱1本あたりの仮単価（円）
const UNIT_PRICE_POST = 2500;

// 端部キャップなど、固定の付属品単価（円）
const UNIT_PRICE_END_PARTS = 1500;

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("fence-form");
    const calcButton = document.getElementById("calc-button");
    const resetButton = document.getElementById("reset-button");

    const resultSummary = document.getElementById("result-summary");
    const resultTables = document.getElementById("result-tables");
    const qtyBody = document.getElementById("qty-body");
    const costBody = document.getElementById("cost-body");
    const subtotalCell = document.getElementById("subtotal-cell");
    const taxCell = document.getElementById("tax-cell");
    const totalCell = document.getElementById("total-cell");

    calcButton.addEventListener("click", () => {
        const fenceType = document.getElementById("fence-type").value;
        const height = Number(document.getElementById("height").value);
        const length = Number(document.getElementById("length").value);
        const span = Number(document.getElementById("post-span").value);
        const includeEndPosts = document.getElementById("include-end-posts").checked;
        const unitLabor = Number(document.getElementById("unit-labor").value);

        if (!length || length <= 0) {
            alert("フェンス延長（m）を正しく入力してください。");
            return;
        }
        if (!span || span <= 0) {
            alert("柱ピッチ（m）を正しく入力してください。");
            return;
        }

        // 柱本数の計算（ピッチ＋端部有無）
        const postCount = calcPostCount(length, span, includeEndPosts);

        // 材料費
        const unitMaterial = UNIT_PRICE_MATERIAL[fenceType] || 0;
        const materialCost = Math.round(unitMaterial * length);

        // 柱費用
        const postCost = Math.round(UNIT_PRICE_POST * postCount);

        // 端部部材（両端分）
        const endPartsCount = includeEndPosts ? 2 : 0;
        const endPartsCost = Math.round(UNIT_PRICE_END_PARTS * (endPartsCount > 0 ? 1 : 0));

        // 施工費
        const laborCost = Math.round(unitLabor * length);

        const subtotal = materialCost + postCost + endPartsCost + laborCost;
        const tax = Math.round(subtotal * 0.1);
        const total = subtotal + tax;

        // サマリー表示
        resultSummary.textContent = [
            `延長 ${length.toFixed(1)} m、高さ ${height} mm のフェンスを想定しています。`,
            `柱ピッチは ${span.toFixed(1)} m、柱本数は ${postCount} 本です。`
        ].join(" ");

        // 数量テーブル
        qtyBody.innerHTML = "";
        addRow(qtyBody, "フェンス本体", `${length.toFixed(1)}`, "m");
        addRow(qtyBody, "柱", `${postCount}`, "本");
        addRow(qtyBody, "端部部材", `${endPartsCount}`, "ヶ所");
        addRow(qtyBody, "施工延長", `${length.toFixed(1)}`, "m");

        // 金額テーブル
        costBody.innerHTML = "";
        addCostRow(costBody, "フェンス本体", unitMaterial, length, materialCost);
        addCostRow(costBody, "柱", UNIT_PRICE_POST, postCount, postCost);
        addCostRow(costBody, "端部部材一式", endPartsCost || 0, endPartsCount > 0 ? 1 : 0, endPartsCost);
        addCostRow(costBody, "施工費", unitLabor, length, laborCost);

        subtotalCell.textContent = formatYen(subtotal);
        taxCell.textContent = formatYen(tax);
        totalCell.textContent = formatYen(total);

        resultTables.hidden = false;
    });

    resetButton.addEventListener("click", () => {
        resultSummary.textContent = "入力して「計算する」ボタンを押してください。";
        qtyBody.innerHTML = "";
        costBody.innerHTML = "";
        subtotalCell.textContent = "";
        taxCell.textContent = "";
        totalCell.textContent = "";
        resultTables.hidden = true;
    });
});

/**
 * 柱本数の計算
 * @param {number} length フェンス延長(m)
 * @param {number} span 柱ピッチ(m)
 * @param {boolean} includeEndPosts 両端柱を含めるか
 * @returns {number} 柱本数
 */
function calcPostCount(length, span, includeEndPosts) {
    const intervalCount = Math.ceil(length / span);
    if (includeEndPosts) {
        // 端部を含めた本数
        return intervalCount + 1;
    }
    // 端部を含めない場合はそのまま
    return intervalCount;
}

/**
 * 数量テーブルの行追加
 */
function addRow(tbody, label, qty, unit) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${label}</td>
        <td>${qty}</td>
        <td>${unit}</td>
    `;
    tbody.appendChild(tr);
}

/**
 * 金額テーブルの行追加
 */
function addCostRow(tbody, label, unitPrice, qty, amount) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${label}</td>
        <td>${unitPrice ? formatYen(unitPrice) : "-"}</td>
        <td>${qty || 0}</td>
        <td>${amount ? formatYen(amount) : "-"}</td>
    `;
    tbody.appendChild(tr);
}

/**
 * 金額表示のフォーマット（3桁カンマ）
 */
function formatYen(value) {
    return value.toLocaleString("ja-JP", {
        style: "currency",
        currency: "JPY",
        maximumFractionDigits: 0
    });
}

