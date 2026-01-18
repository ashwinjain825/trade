function searchContent(div) {
    const searchTerm = div.value.toLowerCase();
    const searchIn = div.dataset.searchIn;

    notifyUser('Searching in: ' + searchIn, 'info');
}

function sortTradeList(type, trade_no, stock_id) {

    const rawDate = document.getElementById('trade_list_sort_by_date').value;
    let date_range = (rawDate === 'all') 
    ? ['1900-01-01', '2100-12-31'] 
    : [`${rawDate.split('-')[0]}-04-01`, `20${rawDate.split('-')[1]}-03-31`];

    if (!type) type = document.getElementById('trade_list_sort_by_type').value;
    if (!trade_no) trade_no = document.getElementById('trade_list_sort_by_trade_no').value.trim();
    if (!stock_id) stock_id = document.getElementById('trade_list_sort_by_stock_id').value;


    let tradeListSorted = tradeList.map(trade => ({ ...trade }));

    function sortTradeListByDate(date_range) {
        tradeListSorted = tradeListSorted.filter(trade => {
            const tradeDate = new Date(trade.date);
            const startDate = new Date(date_range[0]);
            const endDate = new Date(date_range[1]);
            return tradeDate >= startDate && tradeDate <= endDate;

        });
    }


    function sortTradeListByInstrumentType(type) {
        tradeListSorted = tradeListSorted.filter(trade => trade.type === type);
    }

    function sortTradeListByTradeNo(trade_no) {
        tradeListSorted = tradeListSorted.filter(trade => trade.trade_no === trade_no);
    }

    function sortTradeListByStockId(stock_id) {
        tradeListSorted = tradeListSorted.filter(trade => trade.stock_id === stock_id);
    }

    // Apply filters based on the provided parameters


    
    sortTradeListByDate(date_range);
    // Apply other filters only if they are not 'all'
    if (type.toLowerCase() !== 'all' && type !== '') {
        sortTradeListByInstrumentType(type);
    }
    if (trade_no !== '') {
        sortTradeListByTradeNo(trade_no);
    }
    if (stock_id !== '') {
        sortTradeListByStockId(stock_id);
    }
    update_trade_list_table(tradeListSorted);
    console.log("Sorted on basis of: ", {"Date": date_range, "Type": type, "Trade No": trade_no, "Stock ID": stock_id});
    console.log("Sorted Trade List: ", tradeListSorted);

    return '';
}
