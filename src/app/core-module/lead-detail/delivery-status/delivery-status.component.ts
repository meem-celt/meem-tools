import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit, ChangeDetectorRef } from '@angular/core'
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
	selector: 'delivery-status',
	templateUrl: './delivery-status.component.html',
	styleUrls: ['./delivery-status.component.scss']
})

export class DeliveryStatusComponent implements OnChanges, AfterViewInit {
	@Input() id: number;
	@Input() context: string = '';
	@Input() param: string;
	@Output() public expandEvent = new EventEmitter<Boolean>();
	loaded = false;
	initialCall: boolean = true;
	deliveryData = {};
	nonFormattedDeliveryData = {};
	stateData = { "On Track": 0, "Over Performing": 0, "At Risk": 0 };
	originalOrder = (): number => { return 0; }
	expandDeliveryStatus = false;
	width = "60%";
	componentStatus;
	isCampaign: boolean = false;
	goalPushComponent = false;
	includePushAdServer = ['campaignDetail', 'proposalDetail'];
	goalPushProgress = '0%';
	routeMatch;

	//Mixpanel
	startTime: number;
	endTime: number;
	pushInitial = true;
	trackedData = [];

	constructor(private service: ApiService, private dataShare: DataShareService, private cdr: ChangeDetectorRef,
		private router: Router, private errorsHandling: ErrorHandlingService, public utils: UtilsService,
		private notificationShare: NotificationShare, private mixpanelService: MixpanelService) { }

	ngOnChanges(changes: SimpleChanges) {
		if (changes.id && changes.id.currentValue !== undefined) {
			this.includePushAdServer.forEach(route => {
				if (this.router.url.includes(route)) {
					this.routeMatch = true;
				}
			});

			if (this.router.url.includes('proposalDetail')) {
				this.componentStatus = 'Proposal Line Item Status';
				this.isCampaign = false;
				this.context = 'proposal';
			} else {
				this.componentStatus = 'Goal Delivery Status';
				this.isCampaign = true;
				this.context = 'campaign';
			}
			if (this.routeMatch && this.context) {
				this.id = changes.id.currentValue;
				this.refreshPushStatus();
			} else {
				this.goalPushComponent = false;
				this.getData(changes.id.currentValue);
			}
		}
	}

	ngAfterViewInit() {
		this.dataShare.getCampaignPushAdServerStatus().subscribe(result => {
			this.trackedData = [];
			this.includePushAdServer.forEach(route => {
				if (this.router.url.includes(route)) {
					this.routeMatch = true;
				}
			});

			if (this.routeMatch) {
				if (!result) {
					this.goalPushComponent = false;
					if (this.context == 'campaign') {
						this.isCampaign = true;
						this.componentStatus = 'Goal Delivery Status'
					} else {
						this.isCampaign = false;
						this.componentStatus = 'Proposal Line Item Status'
					}
				} else {
					this.goalPushComponent = true;
					if (this.context == 'campaign') {
						this.isCampaign = true;
						this.componentStatus = 'Campaign Push Status'
					} else {
						this.isCampaign = false;
						this.componentStatus = 'Proposal Push Status'
					}
				}
			}
			if (result && this.id) {
				this.loaded = false;
				setTimeout(() => {
					this.initialCall = false;
					this.refreshPushStatus();
				}, 5000);
			}
			this.cdr.detectChanges();
		});
		this.notificationShare.getCampaignPushNotifications().subscribe(result => {
			// Verify the notification is for the same campaign/proposal
			if (result['id'] === this.id) {
				this.initialCall = false;
				this.refreshPushStatus();
			}
		})
	}

	getData(id) {
		this.startTime = new Date().getTime();
		const queryString = '&'.concat(this.param, '=', id.toString());
		if (this.context === 'proposal') {
			let params = {
				proposal: this.id,
				depth: 1
			}
			this.service.getProposalLineItem('', params).subscribe((result: any) => {
				this.deliveryData = result;
				this.loaded = true;
				this.endTime = new Date().getTime();
				this.mixpanelWidgetEvent();
			})
		} else {
			this.service.getGoalDeliveryData(queryString)
				.subscribe((result: any) => {
					if (result && result.hasOwnProperty('goals') && result.goals.length > 0) {
						result.goals.map(obj => {
							Object.keys(obj).forEach((key, value) => {
								if (key == 'state' && this.stateData.hasOwnProperty(obj[key])) {
									this.stateData[obj[key]] += 1;
								}
							})
						});
					}
					if(result.goals && Array.isArray(result.goals)) {
						this.nonFormattedDeliveryData['total_delivered'] = 0;
						this.nonFormattedDeliveryData['total_booked'] = 0;
						result.goals.forEach(goal => {
							this.nonFormattedDeliveryData['total_delivered'] += goal.deliveredRevenue;
							this.nonFormattedDeliveryData['total_booked'] += goal.bookedRevenue							
						});
					}
					this.deliveryData = result;
					this.loaded = true;
					this.endTime = new Date().getTime();
					this.mixpanelWidgetEvent();
				});
		}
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

	refreshPushStatus() {
		this.startTime = new Date().getTime();
		this.service.getPushStatus(this.context, this.id).subscribe({ next: result => {
			if (result && result.campaignPushStatus) {
				this.formatCampaignData(result, this.initialCall);
			} else if (result && result['proposal_push_status']) {
				this.formatProposalData(result, this.initialCall);
			}
			this.cdr.detectChanges();
			this.endTime = new Date().getTime();
			this.mixpanelWidgetEvent();
		}, error: error => {
			this.utils.setErrors(error);
		}});
	}

	formatProposalData(proposalData, initialCall) {
		if (!this.goalPushComponent) {
			this.getData(this.id);
			this.loaded = true;
			return;
		} else {
			this.loaded = true;
			this.deliveryData = proposalData;
		}
		proposalData['proposal_lineItems'].forEach(proposalLI => {
			if (proposalLI.errors && proposalLI.errors.length > 0) {
				let data = {
					"name": proposalLI.name,
					"type": 'proposalLineItem',
					"id": proposalLI.id,
					"lastModified": new Date(),
					"errorsCount": proposalLI.errors.length,
					"errorDetails": proposalLI.errors,
					"url": "core/proposalLineItemDetail/" + proposalLI.id,
					"errorType": 'errors'
				}
				this.errorsHandling.add(data);
			}
			this.goalPushProgress = Math.round((proposalData.successCount / (proposalData['proposal_li_count'])) * 100) + '%';
			if (!this.pushInitial) {
				this.mixpanelPushEvent('Proposal Line Item', proposalLI);
			} else {
				this.pushInitial = false;
			}
		});

		this.dataShare.togglePushToAdserverButtonStatus(false);
		if (proposalData['proposal_push_status'] === 'SUCCESS' && !initialCall) {
			this.utils.setToast(Utility.camelCaseToSentenceCase(this.context) + ' has been pushed to Adserver');
			this.initialCall = true;
		} else if (proposalData['proposal_push_status'] === 'FAILED' && !initialCall) {
			this.utils.showErrorsOnPushToAdserver(this.context, this.id);
			this.utils.setToast(Utility.camelCaseToSentenceCase(this.context) + ' has not been pushed to Adserver');
			this.initialCall = true;
		}
	}

	formatCampaignData(campaignData, initialCall) {
		if (!this.goalPushComponent) {
			this.getData(this.id);
			this.loaded = true;
		} else {
			this.loaded = true;
			this.deliveryData = campaignData;
		}
		campaignData.goals.forEach(goal => {
			if (goal.errors && goal.errors.length > 0) {
				let data = {
					"name": goal.name,
					"type": 'Goal',
					"id": goal.id,
					"lastModified": new Date(),
					"errorsCount": goal.errors.length,
					"errorDetails": goal.errors,
					"url": "core/goalDetail/" + goal.id,
					"errorType": 'errors'
				}
				this.errorsHandling.add(data);
			}
			this.goalPushProgress = Math.round((campaignData.successCount / (campaignData.goalsCount)) * 100) + '%';
			if (!this.pushInitial) {
				this.mixpanelPushEvent('Goal', goal);
			} else {
				this.pushInitial = false;
			}
		});

		this.dataShare.togglePushToAdserverButtonStatus(false);
		if (campaignData.campaignPushStatus === 'SUCCESS' && !initialCall) {
			this.utils.setToast(Utility.camelCaseToSentenceCase(this.context) + ' has been pushed to Adserver');
			this.initialCall = true;
		} else if (campaignData.campaignPushStatus === 'FAILED' && !initialCall) {
			this.utils.showErrorsOnPushToAdserver(this.context, this.id);
			this.utils.setToast(Utility.camelCaseToSentenceCase(this.context) + ' has not been pushed to Adserver');
			this.initialCall = true;
		}
	}

	// Function for Mixpanel Tracking
	mixpanelWidgetEvent() {
		this.mixpanelService.widgetUpdated(this.componentStatus, this.expandDeliveryStatus, this.startTime, this.endTime);
		this.cdr.detectChanges();
	}

	mixpanelPushEvent(type: string, data: any) {
		if (['SUCCESS', 'FAILED'].includes(data.status) && !this.trackedData.includes(data.id)) {
			if (data.status == 'FAILED') {
				this.mixpanelService.pushEvent(type, false, data.error, data.id);
			} else {
				this.mixpanelService.pushEvent(type, true, ['NA'], data.id);
			}
			this.trackedData.push(data.id);
		}
	}
}
