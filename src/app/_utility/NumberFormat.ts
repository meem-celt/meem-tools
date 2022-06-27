export class NumberFormat {
    static nFormatter(num, digits = 0, locale = 'en-IN', si = null) {
        let rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
        if (si === null) {
            if (locale == 'en-IN') {
                si = [
                        { value: 1, symbol: "" },
                        { value: 1E3, symbol: "K" },
                        { value: 1E5, symbol: "L" },
                        { value: 1E7, symbol: "Cr" }
                ]
            } else {
                si = [
                    { value: 1, symbol: "" },
                    { value: 1E3, symbol: "K" },
                    { value: 1E6, symbol: "M" },
                    { value: 1E9, symbol: "B" }
                ]
            }

            let i: number;
            for (i = si.length - 1; i > 0; i--) {
                if (num >= si[i].value) {
                break;
                }
            }
            return {
                'si': si[i],
                'value': (num / si[i].value).toFixed(digits).replace(rx, "$1"),
                'symbol': si[i].symbol
            }
        } else {
            return Number((num / si.value).toFixed(digits));
        }
    }
}