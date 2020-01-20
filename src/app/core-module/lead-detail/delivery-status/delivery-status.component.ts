import { Component, OnInit } from '@angular/core'
import { ApiService } from 'src/app/_services/api.service';
@Component({
	selector: 'delivery-status',
	templateUrl: './delivery-status.component.html',
	styleUrls: ['./delivery-status.component.scss']
})

export class DeliveryStatusComponent implements OnInit{
	deliveryData: any;
	stateData = {}
	bookedRevenue: Number;
	deliveredRevenue: Number;
	constructor(private service: ApiService){
	}


	assignClassToObjects( dict: JSON){

	}

    ngOnInit() {
		this.service.getGoalDeliveryData()
		.subscribe((result: any) => {
				this.deliveryData = result;
				for(let i = 0; i < result.length; i++){
					if (result[i].state in this.stateData){
					this.stateData[result[i].state] += 1;
						}
					else{
						this.stateData[result[i].state] = 1;
						}
					this.bookedRevenue += this.deliveryData.bookedRevenue
					this.deliveredRevenue += this.deliveryData.deliveredRevenue
					this.assignClassToObjects(result[i]);
					}
					console.log(this.deliveryData)
			});
		}


	}
