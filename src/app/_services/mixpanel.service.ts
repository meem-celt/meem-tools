import { Injectable } from '@angular/core';
import mixpanel from 'mixpanel-browser';
import { differenceInDays } from 'date-fns/esm';
import { StartupService } from './startUp.service';
import { UserService } from './user.service';
@Injectable({
  providedIn: 'root'
})
export class MixpanelService {
  currentPage: string;
  superProperties: {};
  userDetails: {};
  attemptsTaken = 0;
  optionSelected: string;
  tabName: string;
  tabExpand: boolean;
  dataTableFilter: string;
  currentDomain = (window.location.hostname).includes('voiro.com') ? (window.location.hostname).replace('.voiro.com', '') : window.location.hostname;
  mixpanelEnabled = false;

  constructor(private startUpService: StartupService, private userService: UserService) { }

  initializeMixPanel() {
    const base_data = this.startUpService.startupData;
    if (base_data && base_data.hasOwnProperty('mixpanel') && base_data['mixpanel']) {
      this.mixpanelEnabled = true;
      mixpanel.init(base_data['mixpanel']);
    }
  }

  addSuperProperties() {
    this.userDetails = { ...this.userService.userProfileDetails };
    this.superProperties = {
      UserId: this.currentDomain ? this.currentDomain + '_' + this.userDetails['id'] : this.userDetails['id'],
      RegistrationDate: this.userDetails['date_joined'],
      Environment: window.location['hostname'],
      UserName: this.userDetails['username'],
      UserTeam: this.userDetails['user_team'] ? this.userDetails['user_team']['name'] : '',
      UserType: this.userDetails['user_type'] ? this.userDetails['user_type']['name'] : '',
      Designation: this.userDetails['designation']
    };
  }

  /********** PAGE LOADED EVENTS **********/
  pageLoaded(previousUrl: string, currentUrl: string, timeSpentOnLastPage: number) {
    this.currentPage = currentUrl;
    let obj = {
      'PageName': this.currentPage,
      'PreviousPage': previousUrl,
      'TimeSpentOnLastPage': timeSpentOnLastPage
    };
    this.track('PageLoaded', obj);
  }
  
  detailPageLoad(name: string, data: any) {
    this.track(name, data);
  }

  /********** LOGIN EVENTS **********/
  loggedIn() {
    let obj = {
      'DaysSinceLastLogin': differenceInDays(new Date(), new Date(this.userDetails['last_login'])),
      'AttemptsTaken': ++this.attemptsTaken
    };
    this.track('LoggedIn', obj);
    this.attemptsTaken = 0;
  }

  loginError(errorDetails: string) {
    this.track('LoginError', {
      'ErrorType': errorDetails,
      'Attempt': ++this.attemptsTaken
    });
  }

  /********** REVENUE DRILL DOWN EVENTS **********/
  toggleButtonSelected(optionSelected: string) {
    this.optionSelected = optionSelected;
    this.track('ToggleButtonSelected', { 'OptionSelected': this.optionSelected });
  }

  /********** DATATABLE EVENTS **********/
  setFirstTab(name: string) {
    this.tabName = name;
  }

  tabClicked(name: string, expanded: boolean) {
    this.tabName = name;
    this.tabExpand = expanded;
    let obj = {
      'PageName': this.currentPage,
      'Name': this.tabName,
      'Expanded': this.tabExpand
    };
    if (this.currentPage == 'Revenue Drill-down') {
      obj['Type'] = this.optionSelected;
    }
    this.track('TabClicked', obj);
  }

  tabExpanded(expanded: boolean) {
    this.tabClicked(this.tabName, expanded);
  }

  setDataTableFilter(filters: any) {
    this.dataTableFilter = filters;
  }

  dataTableUpdated(startTime: number, endTime: number) {
    let obj = {
      'Filters': this.dataTableFilter,
      'DataTableName': this.tabName,
      'PageName': this.currentPage,
      'Expanded': this.tabExpand,
      'LoadTime': endTime - startTime
    };
    this.track('DataTableUpdated', obj);
  }

  dataTableActions(action: string, success?: boolean) {
    let obj = {
      'PageName': this.currentPage,
      'DataTableName': this.tabName,
      'ActionName': action,
      'Success': success
    };
    this.track('DataTableActions', obj);
  }

  /***************** DASHBOARD EVENT **************/
  customDashboard(dashboardName: string, cardName: string) {
    let obj = {
      'DashboardName': dashboardName,
      'CardName': cardName
    };
    this.track('CustomDashboard', obj);
  }

  /***************** WIDGET EVENTS **************/
  widgetUpdated(name: string, expanded: boolean, startTime: number, endTime: number, globalFilter?: any[]) {
    let obj = {
      'PageName': this.currentPage,
      'WidgetName': name,
      'Expanded': expanded,
      'LoadTime': endTime - startTime
    };
    if (globalFilter) {
      globalFilter = globalFilter.map(filter => JSON.stringify(filter).replace(/"/g, "'"));
      Object.assign(obj, { 'GlobalFilter': JSON.stringify(globalFilter).replace(/"{/g, "{").replace(/}"/g, "}") });
    }
    this.track('WidgetUpdated', obj);
  }

  /***************** REPORT EVENTS **************/
  reportGenerated(format: string, name: string, type: string) {
    let obj = {
      'Source': this.currentPage,
      'ReportType': type,
      'ReportName': name,
      'ReportFormat': format
    };
    this.track('ReportGenerated', obj);
  }

  reportHistory(action: string, searchTerm: string) {
    let obj = {
      'ReportAction': action,
      'SearchString': searchTerm
    };
    this.track('ReportHistory', obj);
  }

  reportRefreshed(name: string, values: any, reset: boolean) {
    let obj = {
      ...values,
      'ResetPressed': reset
    };
    this.track((name == "Indirect" ? "Indirect" : "Direct") + 'ReportRefreshed', obj);
  }

  /***************** FORM EVENTS **************/
  sidePaneEvent(entity: string, type: string, success: boolean, error: string, id: string, timeTaken: number) {
    let obj = {
      'Entity': entity,
      'ID': id,
      'Type': type,
      'TimeTaken': timeTaken,
      'Success': success,
      'FailureReason': error
    };
    this.track('SidePaneEvent', obj);
  }
  
  wizardEvent(entity: string, type: string, success: boolean, error: string, id: string, timeTaken: number) {
    let obj = {
      'Entity': entity,
      'ID': id,
      'Type': type,
      'TimeTaken': timeTaken,
      'Success': success,
      'FailureReason': error
    };
    this.track('WizardEvent', obj);
  }

  datatableFormEvent(entity: string, type: string, success: boolean, error: string, id: string, timeTaken: number) {
    let obj = {
      'Entity': entity,
      'ID': id,
      'Type': type,
      'TimeTaken': timeTaken,
      'Success': success,
      'FailureReason': error
    };
    this.track('WizardEvent', obj);
  }

  sidePaneTabChangedEvent(tabName: string, sidePaneName: string) {
    let obj = {
      'Tab': tabName,
      'SidePaneName': sidePaneName
    };
   this.track('SidePaneTabChangedEvent', obj);
  }

  sidePaneSourceEvent(sidePaneName: string) {
    if(this.currentPage) {
      let obj = {
        'Page': this.currentPage,
        'SidePaneName': sidePaneName
      };
      this.track('SidePaneSourceEvent', obj);
    }
  }

  /***************** TOP ACTION EVENTS **************/
  approvalEvent(action: string, success: boolean, error: string[], id: string) {
    let obj = {
      'ApprovalAction': action,
      'ID': id,
      'Success': success,
      'FailureReason': error
    };
    this.track('ApprovalEvent', obj);
  }
  
  pushEvent(type: string, success: boolean, error: string[], id: string) {
    let obj = {
      'PushType': type,
      'ID': id,
      'Success': success,
      'FailureReason': error
    };
    this.track('PushEvent', obj);
  }
  
  notifyTeamEvent(type: string, success: boolean, error: string, id: string) {
    let obj = {
      'NotificationType': type,
      'ID': id,
      'Success': success,
      'FailureReason': error
    };
    this.track('NotifyTeam', obj);
  }
  
  pushPtpEvent(success: boolean, error: string, id: string) {
    let obj = {
      'ID': id,
      'Success': success,
      'FailureReason': error
    };
    this.track('PTP_Push', obj);
  }
  
  initiateVerificationEvent(success: boolean, error: string, id: string) {
    let obj = {
      'ID': id,
      'Success': success,
      'FailureReason': error
    };
    this.track('InitiateVerification', obj);
  }
  
  detailPageActionEvent(action: string, id: string) {
    let obj = {
      'PageName': this.currentPage,
      'Action': action,
      'ID': id
    };
    this.track('DetailPageAction', obj);
  }
  
  hoverActionEvent(action: string) {
    let obj = {
      'PageName': this.currentPage,
      'DataTableName': this.tabName,
      'Action': action
    };
    this.track('HoverAction', obj);
  }

  /***************** ERROR COMPONENT EVENTS **************/
  errorEvent(name: string, id: string, type: string) {
    let obj = {
      'PageName': this.currentPage,
      'ID': id,
      'Name': name,
      'Type': type
    };
    this.track('ErrorEvent', obj);
  }

  errorTabClickedEvent(type: string) {
    let obj = {
      'PageName': this.currentPage,
      'Type': type
    };
    this.track('ErrorTabClicked', obj);
  }

  /***************** SIMULATION EVENTS **************/
  simulationEvent(entity: string, server: string, success: boolean, id: string) {
    let obj = {
      'Entity': entity,
      'AdServer': server,
      'Success': success,
      'SimulationID': id
    };
    this.track('SimulationEvent', obj);
  }

  /***************** POPUP FORM EVENTS **************/
  bulkFieldUpdate(entity: string, field: string) {
    let obj = {
      'entity': entity,
      'field': field
    };
    this.track('BulkFieldUpdate', obj);
  }

  /***************** MIXPANEL TRACK **************/
  track(name: string, obj: {}) {
    if (this.mixpanelEnabled) {
      mixpanel.track(name, { ...this.superProperties, ...obj });
    }
  }
}
