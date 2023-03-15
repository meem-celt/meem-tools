// import { BsModalService } from "ngx-bootstrap/modal";
// import { DataShareService } from "src/app/_services/dataShare.service";

// class RightClickService {
//     constructor(private modalService: BsModalService,
//         private dataShare: DataShareService) {
        
//     }


//     handleRightClickCase(event, footerTitle, id, rowAction) {
//         switch (event.option?.actionType?.name) {

//             case "edit":
//               if (['Meeting', 'Contact', 'Master Agencies', 'Action Item', 'Commitment'].includes(this.footerTitle) && id) {
//                 this.dataShare.toggleCommonSidePaneState({
//                   'id': id,
//                   'key': this.rowAction.key, 'isOpened': true
//                 });
//               } else {
//                 this.formUtilService.setCreateEditForm(id, this.getAddButtonId(detailPageUrl, addButtonId), event?.data?.current_user_permission);
//               }
//               break;
      
//             case DatatableConfig.DUPLICATE:
//               this.formUtilService.setDuplicateEntityForm(this.getAddButtonId(detailPageUrl, ''), id);
//               break;
      
//             case DatatableConfig.DELETE:
//             case DatatableConfig.ARCHIVE:
//               this.showDialogBox(event.option?.actionType?.name, id, url);
//               break;
      
//             case "openInNewTab":
//               window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
//               break;
      
//             case "openInAdServer":
//               //This feature will be integrated in future as it requires BE change.
//               //Expect a key like adserver_url from BE, and then redirect to that URL.
//               break;
      
//             case "copyName":
//               const fieldName = rightClickConfig?.copyNameField || "name";
//               const snackbarFieldName = rightClickConfig?.copyNameSnackbarField || "name";
//               navigator.clipboard.writeText(rowData[fieldName]);
//               this.utilService.setToast(this.footerTitle + ' ' + snackbarFieldName + ' copied');
//               break;
      
//             case "copyLink":
//               navigator.clipboard.writeText(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
//               this.utilService.setToast(this.footerTitle + ' link copied');
//               break;
      
//             case "viewApprovals":
//               this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': id, 'paneType': DatatableConfig.APPROVALPANE, 'tab': 'Approvals' });
//               break;
      
//             case "viewHistory":
//               const historyEvent = event;
//               if(rightClickConfig?.historyNameField) {
//                 historyEvent.data.name = rowData[rightClickConfig?.historyNameField]
//                 historyEvent.data.id = id;
//               }
//               this.showHistoryPane("changeHistory", historyEvent, this.getAddButtonId(detailPageUrl, addButtonId), id);
//               break;
      
//             case "comments":
//               const commentEvent = event;
//               if(rightClickConfig?.commentNameField) {
//                 commentEvent.data.name = rowData[rightClickConfig?.commentNameField]
//                 commentEvent.data.id = id;
//               }
//               this.showHistoryPane("commentsPane", commentEvent, this.getAddButtonId(detailPageUrl, addButtonId), id);
//               break;
      
//             case "reconcileRevenue":
//               const reconId = rowData[rightClickConfig?.reconIdField] || id;
//               const page = rightClickConfig?.reconPage || detailPageUrl.replace('core/', '').split('/')[0];
//               this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': page, 'id': reconId, 'paneType': DatatableConfig.REVENUEPANE });
//               break;
      
//             case "managePermissions":
//               this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.PERMISSIONS, 'page': this.activeUrl.replace('/core/', ''), 'formName': 'permissions_groups', 'expandSidePane': true, 'data': data, 'permission': event?.data?.current_user_permission });
//               break;
      
//             case "manageAttributions":
//               this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': url, 'formName': 'reattributions', 'paneType': DatatableConfig.REATTRIBUTE, 'expandSidePane': true, 'data': data, 'permission': event?.data?.current_user_permission, 'confirmOnClose': true, fromCore: true });
//               break;
            
//             case "viewTicket":
//               this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, paneType: DatatableConfig.TICKETPANE, 'id': rowData?.ticket_ids ? rowData?.ticket_ids : '' });
//               break;
//             case DatatableConfig.SIMPLEBULKWIZARD:
//               this.modalService.show(WizardComponent, {
//                 id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
//                 ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
//               });
//               break;
//           }
//     }
// }