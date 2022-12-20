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
    expanded = false;
    initialLoad = false;
    formLoaded = false;
    colors = [];
    legend: string;
    searchSubject: Subject<string> = new Subject();
    searchSubscription: Subscription;
    searchInput = false;
    searchValue = '';
    formBottom: boolean;
    chartSwitch: any[];
    tabIndex = 0;
    activeChart = 0;

    ngOnInit(): void {
        this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
        this.searchValue = searchTextValue;
        this.searchEmit.emit(searchTextValue);
        });
        if (this.config?.chartSwitch) {
        this.chartSwitch = this.config.chartSwitch;
        }
        if (this.config.colors) {
        this.colors = [...this.config.colors];
        }
        if (['Bar', 'Line', 'Combine'].includes(this.chartType)) {
        this.legend = this.config.height == 1 ? 'top' : 'bottom';
        }
        this.formBottom = this.config?.formBottom;
    }

    onSearchValueChanges(event: any) {
        this.searchSubject.next(event);
    }

    ngOnDestroy(): void {
        this.searchSubscription.unsubscribe();
    }
}
