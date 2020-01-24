import { Component, OnInit, Input, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';

@Component({
    selector: 'app-lead-detail',
    templateUrl: './lead-detail.component.html',
    styleUrls: ['./lead-detail.component.scss']
})

export class LeadDetailComponent implements OnInit {
    private routeSub: Subscription;
    id: number;
    data: {};
    end = 3;
    count: number;
    expand = false;
    expandMetaData = false;
    expandDeliveryStatus = false;
    addButtonToggle: boolean;
    @ViewChild('leadOptions', { static: false }) leadOptions: ElementRef;
    constructor(private route: ActivatedRoute,
        private router: Router,
        private service: ApiService,
        private dataShare: DataShareService) {
        this.dataShare.toggleEditPencilTopHeaderState(true);

        this.dataShare.gettoggleAddState().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                console.log(result);
                this.addButtonToggle = result['isOpened'];
            }
        });
    }

    ngOnInit() {
        this.routeSub = this.route.params.subscribe(params => {
            this.id = params['id'];
            this.getData();
        });
    }

    getData() {
        this.service.getLeadCaptionData(this.id).subscribe(result => {
            this.data = result;
            this.count = result.leadOptions.value.split(", ").length;
        });
    }
    getValue(dict) {
        let value = ''
        if ("pipe" in dict) {
            if (dict["pipe"] == "formatDate") {
                let pipe = new FormatDatePipe();
                value = pipe.transform(dict["value"]);
            }
            if (dict["pipe"] == "formatNumber") {
                let pipe = new FormatNumberPipe();
                value = pipe.transform(dict["value"], "{{ global_preferences.formats__currency_locale }}", { 'suffix': true, 'suffixForm': 'short', 'style': 'currency', 'currency': "INR" });
            }
            if (dict["pipe"] == "truncate") {
                let pipe = new TruncatePipe();
                value = pipe.transform(dict["value"], 30, '...');
            }
        }
        else {
            value = dict["value"];
        }
        return value;
    }

    onExpandMetadata(event) {
        this.expandMetaData = event;

    }
    onExpandDeliveryStatus(event) {
        this.expandDeliveryStatus = event;
    }

}
