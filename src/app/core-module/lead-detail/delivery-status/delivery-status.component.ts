import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core'
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
	selector: 'delivery-status',
	templateUrl: './delivery-status.component.html',
	styleUrls: ['./delivery-status.component.scss']
})

export class DeliveryStatusComponent implements OnChanges {
	@Input() id: number;
	@Input() param: string;
	@Output() public expandEvent = new EventEmitter<Boolean>();
	loaded = false;
	deliveryData: JSON;
	stateData = {"On Track": 0, "Over Performing": 0, "At Risk": 0};
	originalOrder = (): number => {return 0;}
	bookedRevenue = 0;
	deliveredRevenue = 0;
	expandDeliveryStatus: Boolean;
	width = "60%";
	componentStatus;
	goalPushComponent = false;
	includePushAdServer = ['campaignDetail'];
	constructor(private service: ApiService, private dataShare: DataShareService, private router: Router,) {
		this.dataShare.getCampaignPushAdServerStatus().subscribe(result => {
            if(result) {
				
			}
		});
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes.id && changes.id.currentValue !== undefined) {
			this.includePushAdServer.forEach(route => {
				if (this.router.url.includes(route)) {
					this.getCampaignPushStatus(changes.id.currentValue);
				} else {
					this.getData(changes.id.currentValue)
				}
			});				
		}
	}

	getData(id) {
		const queryString = '&'.concat(this.param, '=', id.toString());
		this.service.getGoalDeliveryData(queryString)
			.subscribe((result: any) => {
				for (let i=0; i<result.length; i++) {
					// if (result[i].state in this.stateData) {
					// 	this.stateData[result[i].state] += 1;
					// }
					// else {
					// 	this.stateData[result[i].state] = 1;
					// }
					if (result[i].state.includes("At Risk")) {
						this.stateData["At Risk"] += 1;
						result[i].state = "At Risk";
					}
					if (result[i].state.includes("Over Performing")) {
						this.stateData["Over Performing"] += 1;
						result[i].state = "Over Performing";
					}
					if (result[i].state.includes("On Track")) {
						this.stateData["On Track"] += 1;
						result[i].state = "On Track";
					}
					this.bookedRevenue += result[i].bookedRevenue
					this.deliveredRevenue += result[i].deliveredRevenue

				}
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

	getCampaignPushStatus(id) {
		this.service.getCampaignPushStatus(id).subscribe(campaignData => {
              if(campaignData && campaignData.campaignPushStatus) {
				   //campaignData.campaignPushStatus = 'PROGRESS'
				   if(campaignData.campaignPushStatus === 'NOT STARTED') {
					this.getData(id)
				   }
				   this.goalPushComponent = campaignData.campaignPushStatus === 'NOT STARTED' ? false : true;
				   this.componentStatus = campaignData.campaignPushStatus === 'NOT STARTED' ? 'Goal Delivery Status' : 'Goal Push Status';
			  }
		}, () => {

		});
	}
}