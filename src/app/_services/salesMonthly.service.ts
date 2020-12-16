import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs';
import { AppConfig } from '../app.config';

@Injectable({
    providedIn: 'root'
})
export class SalesMonthlyService {
    count = 0;
    constructor(private http: HttpClient, private config: AppConfig) { }

    private headers = new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json, text/plain'
    });

    postSalesMonthlyMetrics(data): Observable<any> {
        return this.http.post(this.config.salesMonthlyMetrics, data, { headers: this.headers });            
    }

    postSalesPersonMetrics(data): Observable<any> {
        return this.http.post(this.config.salesPersonMetric, data, { headers: this.headers });            
    }

    getRevenueData(data): any {
        data['report_parameters']['metrics'] = ["target"];
        this.postSalesPersonMetrics(data).subscribe(salesPersonData => {
            data['report_parameters']['metrics'] = ["booked_revenue", "delivered_revenue"];
            this.postSalesMonthlyMetrics(data).subscribe(salesMonthlyData => {
                return this.mergeArray(salesPersonData, salesMonthlyData, "monthly");
            });
        });
    }

    mergeArray(a1, a2, key) {
        let results = [];
        const months = a1.map(el => el[key]).concat(a2.map(el => el[key])).sort();
        const monthsUnique = months.filter(function(item, pos) {
            return months.indexOf(item) == pos;
        });
        monthsUnique.forEach(month => {
            const salesMonth = a1.filter(el => el[key] === month);
            const salesPerson = a2.filter(el => el[key] === month);
            if (salesMonth.length === 1 && salesPerson.length === 1) {
                results.push({...salesPerson[0], ...salesMonth[0]});
            } else if (salesMonth.length === 1) {
                results.push(Object.assign({'booked_revenue__sum': 0, 'delivered_revenue__sum': 0}, salesMonth[0]));
            } else if (salesPerson.length === 1) {
                results.push(Object.assign({'target__sum': 0}, salesPerson[0]));
            }
        });
        return results;
    }
}