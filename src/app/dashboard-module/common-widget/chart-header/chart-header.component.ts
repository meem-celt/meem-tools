import { Component, EventEmitter, Input, Output, OnInit, OnDestroy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
    selector: 'dashboard-chart-header',
    templateUrl: './chart-header.component.html',
    styleUrls: ['./chart-header.component.scss']
})
export class ChartHeaderComponent implements OnInit, OnDestroy {
    @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
    @Output() filterEmit: EventEmitter<any> = new EventEmitter();
    @Output() searchEmit: EventEmitter<string> = new EventEmitter();
    @Output() downloadEmit: EventEmitter<boolean> = new EventEmitter();
    @Output() switchChartEmit: EventEmitter<string> = new EventEmitter();
    @Output() tabIndexEmit: EventEmitter<number> = new EventEmitter();
    @Input() config: any;
    @Input() tabs = [];
    @Input() chartType: string;
    @Input() globalFilter: any;
    @Input() formName: string;
    @Input() chartMetrics: any[];
    @Input() resultArrived = false;
    @Input() resultEmpty = false;
    @Input() expanded = false;
    @Input() mini: boolean;
    initialLoad = false;
    formLoaded = false;
    legend: string;
    searchSubject: Subject<string> = new Subject();
    searchSubscription: Subscription;
    searchInput = false;
    searchValue = '';
    formBottom: boolean;
    chartSwitch: any[];
    tabIndex = 0;

    ngOnInit(): void {
        this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
            this.searchValue = searchTextValue;
            this.searchEmit.emit(searchTextValue);
        });
        this.formBottom = this.config?.formBottom;
        if (this.config?.chartSwitch) {
            this.chartSwitch = this.config.chartSwitch.map((chartType: string) => { return { type: chartType, icon: this.getIcon(chartType) }; });
        }
        if (['Bar', 'Line', 'Combine'].includes(this.chartType)) {
            this.legend = this.config.height == 1 || this.formBottom ? 'top' : 'bottom';
        }
    }

    getIcon(chartType: string) {
        let icon = 'icon3-';
        switch(chartType) {
            case 'Bar':
                icon += 'bar-graph';
                break;
            case 'Table':
                icon += 'list-view';
                break;
            case 'Pie':
            case 'Donut':
                icon += 'pie-chart';
                break;
            default:
                icon += 'line-graph';
                break;
        }
        return icon;
    }

    onSearchValueChanges(event: any) {
        this.searchSubject.next(event);
    }

    ngOnDestroy(): void {
        if (this.searchSubscription) {
            this.searchSubscription.unsubscribe();
        }
    }
}
