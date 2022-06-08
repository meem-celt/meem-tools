import { BehaviorSubject, Subject } from "rxjs";
import { subMonths, format, eachMonthOfInterval, isSameMonth, isSameYear, startOfMonth, endOfMonth } from 'date-fns';
import { Injectable } from "@angular/core";
import { DialogModel } from "../_models/dialog.modal";

@Injectable()
export class DataShareService {
    private toggleCommonSidePane = new BehaviorSubject<{}>(null);
    private toggleAdd = new BehaviorSubject<{}>({ 'isOpened': false, 'activeURL': '' });
    private toggleEditPane = new BehaviorSubject<{}>({ 'isOpened': false, 'activeURL': '' });
    private toggleEditTicketPane = new BehaviorSubject<{}>({ 'isOpened': false, 'activeURL': '' });
    private toggleEditFromDTPane = new BehaviorSubject<{}>(null);
    private toggleWizard = new BehaviorSubject<{}>({ 'open': false, 'id': null, 'item': '' });
    private toggleUploadModal = new BehaviorSubject<{}>({ 'isOpened': false, 'formGroupName': null });
    private toggleFilePreviewModal = new BehaviorSubject<boolean>(false);
    private toggleEditPencilTopHeader = new BehaviorSubject<boolean>(false);
    private toggleIsPaneClosedable = new BehaviorSubject<boolean>(true);
    private stickyHeaderTitle = new BehaviorSubject<{}>({});
    private toggleDialogFormModal = new BehaviorSubject<{}>({ 'isOpened': false, 'editObject': null, 'formGroupName': null });
    private toggleCommentSidePane = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null });
    private lineItemPane = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null });
    private goalPane = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null });
    private datepickerClose = new BehaviorSubject<boolean>(true);
    private tabChanged = new BehaviorSubject<boolean>(true);
    private resetUploadModal = new BehaviorSubject<boolean>(true);
    private reloadTabCount = new BehaviorSubject<boolean>(false);
    private reloadDatatable = new BehaviorSubject<boolean>(false);
    private refreshOrgLogo = new BehaviorSubject<boolean>(false);
    private globalSearchToggle = new BehaviorSubject<boolean>(true);
    private dropDownData = new BehaviorSubject<{}>({});
    private approvalPane = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null });
    private isDataTableExpanded = new BehaviorSubject<boolean>(false);
    private togglePopulateMetadataModal = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null, 'key': null });
    private wizardId = new BehaviorSubject<number>(null);
    private wizardRightClick = new BehaviorSubject<{}>({ 'currentIndex': 0, 'nextIndex': 0 });
    private selectedRateCardJourney = new BehaviorSubject<{}>({});
    private selectedDrilldown = new BehaviorSubject<{}>({ label: 'Regular', value: 'regular' });
    private targetingReset = new BehaviorSubject<{}>({ 'isReset': false, 'data': null, 'formName': null });
    private pageReload = new BehaviorSubject<boolean>(false);
    private tabReload = new BehaviorSubject<string>('');
    private navTabReload = new BehaviorSubject<string>('');
    public isShowDropDown = new BehaviorSubject<boolean>(false);
    private uploadDocsAfterCreate = new BehaviorSubject<{}>({});
    public isErrorHandlingVisible = new BehaviorSubject<boolean>(false);
    public isCampaignPushAdServer = new BehaviorSubject<boolean>(false);
    private reloadData = new BehaviorSubject<boolean>(false);
    private hasNotificationPermissions = new BehaviorSubject<boolean>(false);
    private uploadDocsInfo = new BehaviorSubject<[]>([]);
    private reloadBulkUploadDatatableSummaryStatus = new Subject<boolean>();
    private dialogBox = new BehaviorSubject<{}>(null);
    private checkApprovalStatus = new BehaviorSubject<boolean>(false);
    private isDocumentUploaded = new BehaviorSubject<number>(0);
    private reloadTargeting = new BehaviorSubject<boolean>(false);
    private entityTab = new BehaviorSubject<{}>(null);
    private entityTabReload = new BehaviorSubject<{}>(null);
    private loader = new BehaviorSubject<{}>({ loading: false });
    private bulkUploadValidationReady = new Subject<boolean>();
    private snackbar = new BehaviorSubject<any>(null);
    private debugLogToggle = new BehaviorSubject<{}>({});
    private globalFilter = new BehaviorSubject<{}>({});
    private simulationTargetingData = new BehaviorSubject<{}>({});
    private targetingTabSelected = new BehaviorSubject<{}>({});
    private creativeList = new Subject<boolean>();
    private reloadCreativePage = new Subject<boolean>();
    private commonMetaReload = new Subject<boolean>();
    private rightClickDropdown = new Subject<boolean>();
    private historyPaneDetails = new BehaviorSubject<{}>({});
    private multiInputAttributes = new BehaviorSubject<{}>({});
    private rightClickEntityDetails = new BehaviorSubject<{}>({});
    private permission = new BehaviorSubject<string>('');

    toggleWizardState(state) {
        this.toggleWizard.next(state);
    }
    getWizardState() {
        return this.toggleWizard.asObservable();
    }
    getFilePreviewModalState() {
        return this.toggleFilePreviewModal.asObservable();
    }
    setFilePreviewModalState(state) {
        this.toggleFilePreviewModal.next(state);
    }
    setWizardId(state) {
        this.wizardId.next(state)
    }
    getWizardId() {
        return this.wizardId.asObservable();
    }
    getNotificationPermission() {
        return this.hasNotificationPermissions.asObservable();
    }
    setNotificationPermission(state) {
        this.hasNotificationPermissions.next(state);
    }
    getUploadModal() {
        return this.toggleUploadModal.asObservable();
    }
    setUploadModal(state) {
        this.toggleUploadModal.next(state);
    }
    getPageReload() {
        return this.pageReload.asObservable();
    }
    setPageReload(state) {
        this.pageReload.next(state);
    }
    getTabReload() {
        return this.tabReload.asObservable();
    }
    setTabReload(state) {
        this.tabReload.next(state);
    }
    getNavTabReload() {
        return this.navTabReload.asObservable();
    }
    setNavTabReload(state) {
        this.navTabReload.next(state);
    }
    setDocumentsTab(state) {
        this.reloadData.next(state);
    }
    getDocumentsTab() {
        return this.reloadData.asObservable();
    }
    getUploadModalReset() {
        return this.resetUploadModal.asObservable();
    }
    setUploadModalReset(state) {
        this.resetUploadModal.next(state);
    }
    getPopulateMetadataModal() {
        return this.togglePopulateMetadataModal.asObservable();
    }
    setPopulateMetadataModal(state) {
        this.togglePopulateMetadataModal.next(state);
    }
    getDialogFormModal() {
        return this.toggleDialogFormModal.asObservable();
    }
    setDialogFormModal(state) {
        this.toggleDialogFormModal.next(state);
    }
    getWizardRightClick() {
        return this.wizardRightClick.asObservable();
    }
    setWizardRightClick(state) {
        this.wizardRightClick.next(state);
    }
    getRateCardJourney() {
        return this.selectedRateCardJourney.asObservable();
    }
    setRateCardJourney(state) {
        this.selectedRateCardJourney.next(state);
    }
    setUploadDocsAfterCreate(state) {
        this.uploadDocsAfterCreate.next(state);
    }
    getUploadDocsAfterCreate() {
        return this.uploadDocsAfterCreate.asObservable();
    }
    toggleAddState(state) {
        this.toggleAdd.next(state);
    }
    getToggleAddState() {
        return this.toggleAdd.asObservable();
    }
    toggleEditPaneState(state) {
        this.toggleEditPane.next(state);
    }
    getToggleEditPaneState() {
        return this.toggleEditPane.asObservable();
    }
    toggleEditPaneFromDTState(state) {
        this.toggleEditFromDTPane.next(state);
    }
    getToggleEditPaneFomDTState() {
        return this.toggleEditFromDTPane.asObservable();
    }
    toggleEditPencilTopHeaderState(state) {
        this.toggleEditPencilTopHeader.next(state);
    }

    getToggleEditPencilTopHeaderState() {
        return this.toggleEditPencilTopHeader.asObservable();
    }

    toggleIsDirectiveClose(state) {
        this.toggleIsPaneClosedable.next(state);
    }

    getToggleIsDirectiveClose() {
        return this.toggleIsPaneClosedable.asObservable();
    }

    toggleCommentPane(state) {
        this.toggleCommentSidePane.next(state);
    }

    gettoggleCommentPane() {
        return this.toggleCommentSidePane.asObservable();
    }

    toggleLineItemPane(state) {
        this.lineItemPane.next(state);
    }

    setTabChanged(status) {
        this.tabChanged.next(status);
    }

    getTabChanged() {
        return this.tabChanged.asObservable();
    }

    setDrilldown(state) {
        this.selectedDrilldown.next(state);
    }

    getDrilldown() {
        return this.selectedDrilldown.asObservable();
    }

    getLineItemPane() {
        return this.lineItemPane.asObservable();
    }

    toggleGoalPane(state) {
        this.goalPane.next(state);
    }

    getGoalPane() {
        return this.goalPane.asObservable();
    }

    toggleCloseDatePicker(state) {
        this.datepickerClose.next(state);
    }

    getToggleCloseDatePicker() {
        return this.datepickerClose.asObservable();
    }

    setStickyHeaderTitle(title) {
        this.stickyHeaderTitle.next(title);
    }

    getStickyHeaderTitle() {
        return this.stickyHeaderTitle.asObservable();
    }

    toggleReloadTabCount(state) {
        this.reloadTabCount.next(state);
    }

    getToggleReloadTabCount() {
        return this.reloadTabCount.asObservable();
    }

    toggleReloadDatatable(state) {
        this.reloadDatatable.next(state);
    }

    getToggleReloadDatatable() {
        return this.reloadDatatable.asObservable();
    }

    toggleGlobalSearch(state) {
        this.globalSearchToggle.next(state);
    }

    toggleNewOrgLogo(state) {
        this.refreshOrgLogo.next(state);
    }

    getNewOrgLogo() {
        return this.refreshOrgLogo.asObservable();
    }

    getToggleGlobalSearch() {
        return this.globalSearchToggle.asObservable();
    }

    setDropdownData(data) {
        this.dropDownData.next(data);
    }

    getDropDownData() {
        return this.dropDownData.asObservable();
    }

    setDocumentUploadIndex(data) {
        this.isDocumentUploaded.next(data);
    }

    getDocumentUploadIndex() {
        return this.isDocumentUploaded.asObservable();
    }

    getCurrentMonthAndYear() {
        const date = new Date();
        const currentYear = date.getFullYear();
        const monthNames = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
        const currentMonth = monthNames[date.getMonth()];
        return { 'currentYear': currentYear, 'currentMonth': currentMonth };
    }

    getRandomColor() {
        let colors = ['#FF5252', '#FF9800', '#FCD740', '#19D27E', '#37DEFC', '#7B40FF', '#FC4DC5'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    setCampaignDataState(campainData) {
        let count = 0
        if (campainData && campainData.length > 0) {
            for (let i = 0; i < campainData.length; i++) {
                if (campainData[i].object_state && campainData[i].object_state.length > 0) {
                    if (campainData[i].object_state.includes("Paused")) {
                        count += 1;
                        campainData[i].state = "Paused";
                    }
                    if (campainData[i].object_state.includes("Completed")) {
                        count += 1;
                        campainData[i].state = "Completed";
                    }
                    if (campainData[i].object_state.includes("Live")) {
                        count += 1;
                        campainData[i].state = "Live";
                    }
                } else {
                    count += 1;
                }
            }
        }
        return { 'data': campainData, 'totalCount': count };
    }

    getBackGroundColor(state) {
        if (state == "Paused") {
            return "#e4e7ff";
        }
        else if (state == "Live") {
            return "#ddfaed";
        }
        else if (state == "Completed") {
            return "#eeeff5";
        }
    }

    getTextColor(state) {
        if (state == "Paused") {
            return "#051bc8";
        }
        else if (state == "Live") {
            return "#00a359";
        }
        else if (state == "Completed") {
            return "#636681";
        }
    }

    getDateRangeForActiveLeads(month) {
        const start_date = subMonths(new Date(month), 7);
        const end_date = month;
        return {
            "start_date": format(endOfMonth(start_date), 'yyyy-MM-dd'),
            "end_date": format(startOfMonth(end_date), 'yyyy-MM-dd')
        }
    }

    getRevenueData(data, btwDate) {
        let temp = []
        const monthsBtw = eachMonthOfInterval({ 'start': new Date(btwDate['start_date']), 'end': new Date(btwDate['end_date']) });
        for (let index in monthsBtw) {
            const val = data.findIndex(el => {
                return isSameMonth(new Date(monthsBtw[index]), new Date(el.monthly)) && isSameYear(new Date(monthsBtw[index]), new Date(el.monthly))
            });
            const element = val !== -1 ? data[val] : null;
            const date = new Date(monthsBtw[index]);
            if (element) {
                element.label = format(date, "MMM '''").concat(format(date, 'yy'));
                temp.push(element);
            }
        }
        return temp.reverse();
    }

    toggleCommonSidePaneState(state) {
        this.toggleCommonSidePane.next(state);
    }

    getToggleCommonSidePaneState() {
        return this.toggleCommonSidePane.asObservable();
    }

    togglDataTableExpanded(state) {
        this.isDataTableExpanded.next(state);
    }

    getDataTableExpanded() {
        return this.isDataTableExpanded.asObservable();
    }

    toggleTargetingReset(state) {
        this.targetingReset.next(state);
    }

    getTargetingReset() {
        return this.targetingReset.asObservable();
    }
    toggleDropDownStateForFilter(state) {
        this.isShowDropDown.next(state);
    }

    getDropDownStateForFilter() {
        return this.isShowDropDown.asObservable();
    }

    toggleApprovalPane(state) {
        this.approvalPane.next(state);
    }

    getApprovalPane() {
        return this.approvalPane.asObservable();
    }

    toggleErrorHandlingVisible(state) {
        this.isErrorHandlingVisible.next(state);
    }

    getErrorHandlingVisible() {
        return this.isErrorHandlingVisible.asObservable();
    }

    toggleCampaignPushAdServerStatus(state) {
        this.isCampaignPushAdServer.next(state);
    }

    getCampaignPushAdServerStatus() {
        return this.isCampaignPushAdServer.asObservable();
    }

    setUploadDocsInfo(state) {
        this.uploadDocsInfo.next(state);
    }

    getUploadDocsInfo() {
        return this.uploadDocsInfo.asObservable();
    }
        
    showDialogBox(data: DialogModel) {
        this.dialogBox.next(data);
    }

    closeDialogBox() {
        this.dialogBox.next('close');
    }

    getDialogBoxState() {
        return this.dialogBox.asObservable();
    }

    setBulkUploadDatatableSummaryStatus(status: boolean){
        this.reloadBulkUploadDatatableSummaryStatus.next(status);
    }

    getBulkUploadDatatableSummaryStatus(){
        return this.reloadBulkUploadDatatableSummaryStatus.asObservable();
    }

    setReloadtargeting(state) {
        this.reloadTargeting.next(state);
    }

    getReloadTargeting() {
        return this.reloadTargeting.asObservable();
    }

    getApprovalRequiredStatus() {
        return this.checkApprovalStatus.asObservable();
    }
    setApprovalRequiredStatus(state) {
        this.checkApprovalStatus.next(state);
    }
    setEntityTab(state) {
        this.entityTab.next(state);
    }

    getEntityTab() {
        return this.entityTab.asObservable();
    }

    toggleWidgets(state) {
        this.entityTabReload.next(state);
    }

    getToggleWidgets() {
        return this.entityTabReload.asObservable();
    }

    setLoaderState(state) {
        this.loader.next(state);
    }

    getLoaderState() {
        return this.loader.asObservable();
    }

    setBulkUploadValidationReady(state) {
        this.bulkUploadValidationReady.next(state);
    }

    getBulkUploadValidationReady() {
        return this.bulkUploadValidationReady.asObservable();
    }

    setSnackbar(state) {
        this.snackbar.next(state);
    }
    getSnackbar() {
        return this.snackbar.asObservable();
    }

    toggleDebugLog(state) {
        this.debugLogToggle.next(state);
    }
    getDebugLog() {
        return this.debugLogToggle.asObservable();
    }

    setGlobalFilter(state: any) {
        this.globalFilter.next(state);
    }
    getGlobalFilter() {
        return this.globalFilter.asObservable();
    }
    toggleSimulationTargetingData(state) {
        this.simulationTargetingData.next(state);
    }

    getTargetingTabSelected() {
        return this.targetingTabSelected.asObservable();
    }

    toggleTargetingTabSelected(state) {
        this.targetingTabSelected.next(state);
    }

    getSimulationTargetingData() {
        return this.simulationTargetingData.asObservable();
    }
    
    setCreativeList(state) {
        this.creativeList.next(state);
    }

    getCreativeList() {
        return this.creativeList.asObservable();
    }

    setReloadCreativePage(state) {
        this.reloadCreativePage.next(state);
    }

    getReloadCreativePage() {
        return this.reloadCreativePage.asObservable();
    }

    setHistoryPaneDetails(state) {
        this.historyPaneDetails.next(state);
    }

    getHistoryPaneDetails() {
        return this.historyPaneDetails.asObservable();
    }
    
    setPermission(state) {
        this.permission.next(state);
    }

    getPermission() {
        return this.permission.asObservable();
    }

    setReadOnlyMultiInput(state) {
        this.multiInputAttributes.next(state);
    }

    getReadOnlyMultiInput() {
        return this.multiInputAttributes.asObservable();
    }
    
    getCommonMetaReload() {
        return this.commonMetaReload.asObservable();
    }

    setCommonMetaReload(state) {
        this.commonMetaReload.next(state);
    }
    
    setRightClickDropdown(state) {
        this.rightClickDropdown.next(state);
    }

    getRightClickDropdown() {
        return this.rightClickDropdown.asObservable();
    }
    
    setRightClickEntityDetails(state) {
        this.rightClickEntityDetails.next(state);
    }

    getRightClickEntityDetails() {
        return this.rightClickEntityDetails.asObservable();
    }
}
