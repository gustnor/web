(() => {
    const naverColumns = [
        ["종목코드", "itemcode"],
        ["종목명", "itemname"],
        ["현재가", "nowVal"],
        ["NAV", "nav"],
        ["3개월수익률", "threeMonthEarnRate"],
        ["거래량", "quant"],
        ["거래대금", "amonut"],
        ["시가총액(억)", "marketSum"],
        ["등락률", "changeRate"]
    ];
    const funetfColumns = [
        ["종목코드", "ticker"],
        ["종목명", "fundName"],
        ["현재가", "closePrice"],
        ["등락률", "priceChangeRate"],
        ["1일수익률", "return1D"],
        ["1주수익률", "return1W"],
        ["1개월수익률", "return1M"],
        ["3개월수익률", "return3M"],
        ["6개월수익률", "return6M"],
        ["연초이후수익률", "returnYtd"],
        ["1년수익률", "return1Y"],
        ["시가총액(억)", "marketCap"],
        ["배당수익률", "annualDividendYieldNav"],
        ["총보수", "totalExpenseRatio"],
        ["NAV", "nav"],
        ["거래량", "tradingVolume"],
        ["거래대금", "tradingValue"]
    ];
    const funetfHeaders = funetfColumns.map(([header]) => header);
    const marketCapIndex = funetfHeaders.indexOf("시가총액(억)");

    function value(item, key) {
        const result = item[key];
        return result === null || result === undefined ? "" : String(result);
    }

    function firstValue(item, keys) {
        for (const key of keys) {
            const result = value(item, key).trim();
            if (result) {
                return result;
            }
        }
        return "";
    }

    function toRows(items, columns) {
        return items.map(item =>
            columns.map(([, key]) => value(item, key))
        );
    }

    function toFunetfRows(items) {
        const rowsByCode = new Map();
        items.forEach(item => {
            const row = funetfColumns.map(([, key]) =>
                key === "ticker"
                    ? firstValue(item, ["ticker", "shortCode", "fundCd"])
                    : value(item, key)
            );
            const key = row[0] || value(item, "itemId");
            if (!rowsByCode.has(key)) {
                rowsByCode.set(key, row);
            }
        });
        return [...rowsByCode.values()].sort(
            (left, right) =>
                Number(right[marketCapIndex]) - Number(left[marketCapIndex])
        );
    }

    async function loadJSON(path) {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`${path} 요청 실패 (${response.status})`);
        }
        return response.json();
    }

    window.ETFJson = {
        naverHeaders: naverColumns.map(([header]) => header),
        funetfHeaders,
        naverRows: items => toRows(items, naverColumns),
        funetfRows: toFunetfRows,
        loadJSON
    };
})();
