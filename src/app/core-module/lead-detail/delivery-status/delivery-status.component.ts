import { Component, OnInit, Output, EventEmitter } from '@angular/core'
import { ApiService } from 'src/app/_services/api.service';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';

@Component({
	selector: 'delivery-status',
	templateUrl: './delivery-status.component.html',
	styleUrls: ['./delivery-status.component.scss']
})

export class DeliveryStatusComponent implements OnInit {
	@Output() public expandEvent = new EventEmitter<Boolean>();
	deliveryData: JSON;
	stateData = {"At Risk": 0, "Over Performing": 0, "On Track": 0}
	bookedRevenue = 0;
	deliveredRevenue = 0;
	expandDeliveryStatus: Boolean;
	width = "60%";
	constructor(private service: ApiService) {
	}


	ngOnInit() {
		this.service.getGoalDeliveryData()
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

	expandView(event) {
		this.expandDeliveryStatus = !this.expandDeliveryStatus;
		this.expandEvent.emit(this.expandDeliveryStatus);
	}

	getPercentage(bookedRevenue, deliveredRevenue){
		return Math.round((bookedRevenue/deliveredRevenue) * 100).toString().concat("%");
	}
}
