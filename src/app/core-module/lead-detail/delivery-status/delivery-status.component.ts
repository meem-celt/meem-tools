import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit } from '@angular/core'
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';
import { Router } from '@angular/router';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';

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
	deliveryData = {};
	stateData = {"On Track": 0, "Over Performing": 0, "At Risk": 0};
	originalOrder = (): number => {return 0;}
	bookedRevenue = 0;
	deliveredRevenue = 0;
	expandDeliveryStatus: Boolean;
	width = "60%";
	componentStatus;
	goalPushComponent = false;
	includePushAdServer = ['campaignDetail'];
	goalPushProgress;

	constructor(private service: ApiService, 
		private dataShare: DataShareService,
		private notificationShare: NotificationShare,
		private router: Router, 
		private errorsHandling : ErrorHandlingService) {}
    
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
		this.notificationShare.getCampaignPushNotifications().subscribe(result => {
			// Handle the changes to the result.
			this.deliveryData['goals'].forEach(goal => {
				if (goal.id === result['goal_id']) {
					goal.status = result['status'];
				}
			})
		})
	}

	getData(id) {
		const queryString = '&'.concat(this.param, '=', id.toString());
		this.service.getGoalDeliveryData(queryString)
			.subscribe((result: any) => {
				this.deliveryData = result;
				this.loaded = true;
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
		this.expandDeliveryStatus = !this.expandDeliveryStatus;
		this.expandEvent.emit(this.expandDeliveryStatus);
	}

	getPercentage(bookedRevenue, deliveredRevenue){
		return Math.round((bookedRevenue/deliveredRevenue) * 100).toString().concat("%");
	}

	refreshCampaignPushStatus() {
		this.service.getCampaignPushStatus(this.id, '').subscribe(result => {
			this.deliveryData['goals'] = result;
		})
	}

	getCampaignPushStatus(id) {
		let context = 'campaign';
		this.service.getCampaignORProposalPushStatus(context, id).subscribe(campaignData => {
              if(campaignData && campaignData.campaignPushStatus) {
				   if(campaignData.campaignPushStatus === 'NOT PUSHED') {
					this.getData(id)
					this.loaded = true;
				   } else {
					this.loaded = true; 
					this.deliveryData['goals'] = campaignData.details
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
		}, () => {

		});
	}
}