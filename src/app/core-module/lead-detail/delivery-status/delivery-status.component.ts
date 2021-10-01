import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit } from '@angular/core'
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
	selector: 'delivery-status',
	templateUrl: './delivery-status.component.html',
	styleUrls: ['./delivery-status.component.scss']
})

export class DeliveryStatusComponent implements OnChanges, AfterViewInit {
	@Input() id: number;
	@Input() param: string;
	@Output() public expandEvent = new EventEmitter<Boolean>();
	loaded = false;
	deliveryData: JSON;
	stateData = {"On Track": 0, "Over Performing": 0, "At Risk": 0};
	originalOrder = (): number => {return 0;}
	bookedRevenue = 0;
	deliveredRevenue = 0;
	expandDeliveryStatus = false;
	width = "60%";
	componentStatus;
	goalPushComponent = false;
	includePushAdServer = ['campaignDetail'];
	goalPushProgress;

	//Mixpanel
	startTime: number;
	endTime: number;

	constructor(private service: ApiService, private dataShare: DataShareService,
		private router: Router, private errorsHandling : ErrorHandlingService,
		private mixpanelService: MixpanelService) {}
    
	ngOnChanges(changes: SimpleChanges) {
		if (changes.id && changes.id.currentValue !== undefined) {
			this.includePushAdServer.forEach(route => {
				if (this.router.url.includes(route)) {
					this.getCampaignPushStatus(changes.id.currentValue);
				} else {
					this.goalPushComponent = false;
					this.componentStatus = 'Goal Delivery Status';
					this.getData(changes.id.currentValue)
				}
			});				
		}
	}

	ngAfterViewInit() {
		this.dataShare.getCampaignPushAdServerStatus().subscribe(result => {
            if(result && this.id) {
				this.loaded = false;
				setTimeout(() => {
					this.getCampaignPushStatus(this.id);
				},500);
			}
		});
	}

	getData(id) {
		this.startTime = new Date().getTime();
		const queryString = '&'.concat(this.param, '=', id.toString());
		this.service.getGoalDeliveryData(queryString)
			.subscribe((result: any) => {
				this.deliveryData = result;
				this.loaded = true;
				this.endTime = new Date().getTime();
				this.mixpanelWidgetEvent();
			});
	}

	getStateColor(object: any) {
		if (object.key == 'At Risk') {
			return '#ff5252';
		}
		if (object.key == 'On Track') {
			return '#979797';
		}
		if (object.key == 'Over Performing') {
			return '#ffd740';
		}
	}

	expandView() {
		this.startTime = new Date().getTime();
		this.expandDeliveryStatus = !this.expandDeliveryStatus;
		this.expandEvent.emit(this.expandDeliveryStatus);
		this.endTime = new Date().getTime();
		this.mixpanelWidgetEvent();
	}

	getPercentage(bookedRevenue, deliveredRevenue){
		return Math.round((bookedRevenue/deliveredRevenue) * 100).toString().concat("%");
	}

	getCampaignPushStatus(id) {
		this.startTime = new Date().getTime();
		let context = 'campaign';
		this.service.getCampaignORProposalPushStatus(context, id).subscribe(campaignData => {
            if(campaignData && campaignData.campaignPushStatus) {
				if(campaignData.campaignPushStatus === 'NOT PUSHED') {
					this.getData(id)
					this.loaded = true;;
				} else {
					this.loaded = true;;   
					this.deliveryData = campaignData.details
				}
				campaignData.details.forEach(goal => {
					if(goal.errors && goal.errors.length > 0) {
						let data = {
							"name": goal.name,
							"type": 'Goal',
							"id": goal.id, "lastModified": new Date(), "errorsCount": goal.errors.length, "errorDetails": goal.errors,
							"url": "core/goalDetail/" + goal.id
						}
						this.errorsHandling.add(data);
					}
				});
				this.goalPushProgress = Math.round((campaignData.successCount/(campaignData.details).length)*100) + '%';
				this.goalPushComponent = campaignData.campaignPushStatus === 'NOT PUSHED' ? false : true;
				this.componentStatus = campaignData.campaignPushStatus === 'NOT PUSHED' ? 'Goal Delivery Status' : 'Goal Push Status';
			}
			this.endTime = new Date().getTime();
			this.mixpanelWidgetEvent();
		}, () => {

		});
	}
	
	// Function for Mixpanel Tracking
	mixpanelWidgetEvent() {
		this.mixpanelService.widgetUpdated(this.componentStatus, this.expandDeliveryStatus, this.startTime, this.endTime);
	}
}