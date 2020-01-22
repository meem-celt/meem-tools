import { Component, OnInit, Output, EventEmitter } from '@angular/core'
import { ApiService } from 'src/app/_services/api.service';
@Component({
	selector: 'delivery-status',
	templateUrl: './delivery-status.component.html',
	styleUrls: ['./delivery-status.component.scss']
})

export class DeliveryStatusComponent implements OnInit {
	@Output() public expandEvent = new EventEmitter<Boolean>();
	deliveryData: any;
	stateData = {}
	bookedRevenue = 0;
	deliveredRevenue = 0;
	expandDeliveryStatus: Boolean;
	width = "60%";
	constructor(private service: ApiService) {
	}


	ngOnInit() {
		this.service.getGoalDeliveryData()
			.subscribe((result: any) => {
				this.deliveryData = result;
				for (let i = 0; i < result.length; i++) {
					if (result[i].state in this.stateData) {
						this.stateData[result[i].state] += 1;
					}
					else {
						this.stateData[result[i].state] = 1;
					}
					this.bookedRevenue += result[i].bookedRevenue
					this.deliveredRevenue += result[i].deliveredRevenue
				}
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

}
