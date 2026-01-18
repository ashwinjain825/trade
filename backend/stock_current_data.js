async function getStockDetails(symbol) {
	const url = `https://yahoo-finance166.p.rapidapi.com/api/stock/get-price?region=IN&symbol=${symbol}`;
	const options = {
		method: 'GET',
		headers: {
			'x-rapidapi-key': '160c1b71aemsh00f76d677b6e996p1de7cbjsn16037355ec62',
			'x-rapidapi-host': 'yahoo-finance166.p.rapidapi.com'
		}
	};

	const fallback = {
		symbol: symbol,
		price: 0,
		dayHigh: 0,
		dayLow: 0,
		previousClose: 0,
		open: 0
	};

	try {
		const response = await fetch(url, options);
		const data = await response.json();

		// Check if result exists and contains price
		if (
			!data?.quoteSummary?.result ||
			!Array.isArray(data.quoteSummary.result) ||
			!data.quoteSummary.result[0]?.price
		) {
			return fallback;
		}

		const priceData = data.quoteSummary.result[0].price;

		return {
			symbol: symbol,
			price: priceData?.regularMarketPrice?.raw || 0,
			dayHigh: priceData?.regularMarketDayHigh?.raw || 0,
			dayLow: priceData?.regularMarketDayLow?.raw || 0,
			previousClose: priceData?.regularMarketPreviousClose?.raw || 0,
			open: priceData?.regularMarketOpen?.raw || 0
		};
	} catch (error) {
		console.error("❌ Error:", error);
		return fallback;
	}
}


function add_currentPriceToStocksList() {
	stocksList.forEach(stock => {
		getStockDetails(stock.symbol)
			.then(data => {
				stock.cprice = data.price;
				stock.today_high = data.dayHigh;
				stock.today_low = data.dayLow;
				stock.prev_close = data.previousClose;
				stock.prev_open = data.open;
				renderStockTable();
			})
			.catch(err => console.error("❌ Error fetching stock details:", err));
	});
}