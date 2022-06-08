import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { TreeModule } from '@circlon/angular-tree-component';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgxFileDropModule } from 'ngx-file-drop';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ImageCropperModule } from 'ngx-image-cropper';

import { CommonDatatableComponent } from './datatable/datatable.component';
import { CellComponent } from './datatable/cell/cell.component';
import { PagerComponent } from './datatable/pager/pager.component';
import { HeaderCellComponent } from './datatable/header-cell/header-cell.component';
import { InputFieldsComponent } from './custom-forms/input-fields.component';

import { TypeIconPipe } from './_pipes/type-icon/type-icon.pipe';
import { StatusHTMLPipe } from './_pipes/status-html/status-html.pipe';
import { DateRangePickerComponent } from './custom-forms/date-range-picker/date-range-picker.component';
import { TypeheadDropdownComponent } from './custom-forms/typehead-dropdown/typehead-dropdown.component';
import { TextBoxComponent } from './custom-forms/text-box/text-box.component';
import { BooleanCheckboxComponent } from './custom-forms/boolean-checkbox/boolean-checkbox.component';
import { ProgressChipsComponent } from './custom-forms/progress-chips/progress-chips.component';
import { TagsComponent } from './custom-forms/tags/tags.component';
import { DictToArrayPipe } from 'src/app/_pipes/dictToArray/dict-to-array.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { FilterComponent } from './datatable/filter/filter.component';
import { MultiSelectCheckboxDropdownComponent } from './custom-forms/multi-select-checkbox-dropdown/multi-select-checkbox-dropdown.component';
import { SingleDatePickerComponent } from './custom-forms/single-date-picker/single-date-picker.component';
import { FormArrayComponent } from './custom-forms/form-array/form-array.component';
import { MultiSelectTypeheadDropDownComponent } from './custom-forms/multi-select-typehead-drop-down/multi-select-typehead-drop-down.component';
import { ColumnSelectionComponent } from './datatable/column-selection/column-selection.component';
import { DownloadJSONComponent } from './datatable/download-json/download-json.component';

import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { FormsModule } from '@angular/forms';
import { TabsComponent } from './tabs/tabs.component';
import { MultiSelectCheckboxComponent } from './custom-forms/multi-select-checkbox/multi-select-checkbox.component';
import { ValueRangeComponent } from './custom-forms/value-range/value-range.component';
import { NonAjaxSearchPipe } from './_pipes/nonAjaxSearch/non-ajax-search.pipe';
import { LineItemTargetingSummaryComponent } from '../core-module/lead-detail/lead-li-pane/line-item-targeting-summary/line-item-targeting-summary.component';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown/';
import { SimpleDropdownComponent } from './custom-forms/simple-dropdown/simple-dropdown.component';
import { KeyValueComponent } from './custom-forms/key-value/key-value.component';
import { RadioComponent } from './custom-forms/radio/radio.component';
import { DayPartComponent } from './custom-forms/day-part/day-part.component';
import { BreadcrumbCollapseDirective } from './_directive/breadcrumb-collapse.directive';
import { MultiSelectCheckboxOptionsComponent } from './custom-forms/multi-select-checkbox-options/multi-select-checkbox-options.component';
import { D3RevenueGraphComponent } from './charts/d3-revenue-graph/d3-revenue-graph.component';


import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { MultiSelectCheckboxDropdownSmallComponent } from './custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small.component';
import { ClickOutsideDirective } from './_directive/click-outside.directive';
import { ArrayExpandDirective } from './_directive/array-expand.directive';
import { EllipsesDirective } from './_directive/ellipses.directive';
import { SetRelativeHeightDirective } from './_directive/set-relative-height.directive';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';
import { ComboDatepickerComponent } from './custom-forms/combo-datepicker/combo-datepicker.component';
import { TimePickerComponent } from './custom-forms/day-part/day-part-input-fields/time-picker/time-picker.component';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { BackdropDirective } from './_directive/backdrop/backdrop.directive';
import { DayPartInputFieldsComponent } from './custom-forms/day-part/day-part-input-fields/day-part-input-fields.component';
import { DayPartSelectDaysComponent } from './custom-forms/day-part/day-part-input-fields/day-part-select-days/day-part-select-days.component';
import { KeyValueInputFieldsComponent } from './custom-forms/key-value/key-value-input-fields/key-value-input-fields.component';
import { KeyPartComponent } from './custom-forms/key-value/key-value-input-fields/key-part/key-part.component';
import { ValuePartComponent } from './custom-forms/key-value/key-value-input-fields/value-part/value-part.component';
import { VideoPositionComponent } from './custom-forms/video-position/video-position.component';
import { VideoPositionInputFieldsComponent } from './custom-forms/video-position/video-position-input-fields/video-position-input-fields.component';
import { VideoPositionSelectPodComponent } from './custom-forms/video-position/video-position-input-fields/video-position-select-pod/video-position-select-pod.component';
import { MultiselectDropdownPositionComponent } from './custom-forms/video-position/video-position-input-fields/multiselect-dropdown-position/multiselect-dropdown-position.component';
import { DateRangePipe } from './_pipes/dateRangePipe/dateRange.pipe';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { DateRangeTimePipe } from './_pipes/dateRangeTimePipe/dateRangeTime.pipe';
import { ReportsDownloadComponent } from './reports-download/reports-download.component';
import { ComboFormDatepickerComponent } from './custom-forms/combo-form-datepicker/combo-form-datepicker.component';
import { ShareWithComponent } from './reports-download/share-with/share-with.component';
import { FocusOnShowDirective } from './_directive/appPrefixFocus/prefix-focus.directive';
import { ContextualReportsComponent } from './reports-download/contextual-reports/contextual-reports.component';
import { GlobalReportsComponent } from './reports-download/global-reports/global-reports.component';
import { ReportsHistoryComponent } from './reports-download/reports-history/reports-history.component';
import { ReportFormComponent } from './reports-download/report-form/report-form.component';
import { DropdownDirectionDirective } from './_directive/dropdownDirection/dropdownDirection.directive';
import { SelectTimeZoneComponent } from './custom-forms/day-part/day-part-input-fields/select-time-zone/select-time-zone.component';
import { SkeltonLoaderComponent } from './_shared-utility/skelton-loader/skelton-loader.component';
import { MonthPickerComponent } from './custom-forms/month-picker/month-picker.component';
import { MonthRangePickerComponent } from './custom-forms/month-range-picker/month-range-picker.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BottomHalfDirective } from './_directive/bottom-half/bottom-half.directive';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { NumberFormatPipe } from '../_pipes/numberformat/number-format.pipe';
import { BasicDropdownComponent } from './custom-forms/basic-dropdown/basic-dropdown.component';
import { TrackerPartComponent } from './custom-forms/tracker-part/tracker-part/tracker-part.component';
import { WizardComponent } from './wizard/wizard.component';
import { TopHalfActionComponent } from '../core-module/common/top-half-action/top-half-action.component';
import { WizardTabComponent } from './wizard/wizard-tab/wizard-tab.component';
import { WizardSummaryPaneComponent } from './wizard/wizard-summary-pane/wizard-summary-pane.component';
import { WizardFormPaneComponent } from './wizard/wizard-form-pane/wizard-form-pane.component';
import { WizardBasicDetailsComponent } from './wizard/wizard-basic-details/wizard-basic-details.component';
import { RateDetailsComponent } from './wizard/rate-details/rate-details.component';
import { RateCardTreeComponent } from './wizard/rate-card-tree/rate-card-tree.component';
import { RateMatrixModalComponent } from './wizard/rate-matrix-modal/rate-matrix-modal.component';
import { WizardTargetingComponent } from './wizard/wizard-targeting/wizard-targeting.component';
import { DiscountCalculatorComponent } from './custom-forms/discount-calculator/discount-calculator.component';
import { TargetingComponent } from './tabs/targeting/targeting.component';
import { DateRangePickerWithTimepickerComponent } from './custom-forms/date-range-picker-with-timepicker/date-range-picker-with-timepicker.component';
import { SingleDatePickerWithTimePickerComponent } from './custom-forms/single-date-picker-with-timepicker/single-date-picker-with-timepicker.component';
import { LineItemDocumentsComponent } from './wizard/line-item-documents/line-item-documents.component';
import { UploadButtonComponent } from './custom-forms/upload-button/upload-button.component';
import { PageComponentActionDirective } from './_directive/pageComponentAction/page-component-action.directive';
import { UploadModalComponent } from './upload-modal/upload-modal.component';
import { DatatableDocumentsComponent } from './tabs/datatable-documents/datatable-documents.component';
import { UploadComponent } from './upload-component/upload-component.component';
import { FilePreviewComponent } from './file-preview/file-preview.component';
import { FieldFocusDirective } from './_directive/field-focus.directive';
import { SearchFocusDirective } from './_directive/search-focus.directive';
import { ImageUploadComponent } from './custom-forms/image-upload/image-upload.component';
import { ToggleFieldComponent } from './custom-forms/toggle-field/toggle-field.component';
import { AlignValuesRightPipe } from '../_pipes/alignValuesRight/align-values-right.pipe';
import { RevenueReconciledComponent } from '../revenue-drill-down/revenue-drill-down/revenue-reconciled/revenue-reconciled.component';
import { RevenueBreakdownWidgetComponent } from './charts/revenue-breakdown-widget/revenue-breakdown-widget.component';
import { ToggleComponent } from './toggle/toggle.component';
import { TextAreaComponent } from './custom-forms/text-area/text-area.component';
import { CreateButtonFormFieldComponent } from './custom-forms/create-button-form-field/create-button-form-field.component';
import { ContactFieldComponent } from './custom-forms/contact-field/contact-field.component';
import { LeadMetadataComponent } from '../core-module/lead-detail/metadata/metadata.component';
import { MultiSelectCheckboxDropdownTogglableComponent } from './custom-forms/multi-select-checkbox-dropdown-togglable/multi-select-checkbox-dropdown-togglable.component';
import { CommonFormComponent } from './common-form/common-form.component';
import { DoubleClickFieldComponent } from './double-click-field/double-click-field.component';
import { CommonTextFormatComponent } from './common-text-format/common-text-format.component';
import { RouterModule } from '@angular/router';
import { DatatableDocumentsGenericComponent } from './tabs/datatable-documents-generic/datatable-documents-generic.component';
import { ClientNameConventionService } from '../_services/clientNameConvention.service';
import { ClientNameConventionPipe } from './_pipes/clientNameConvention/client-name-convention.pipe';
import { DummyTabComponent } from './tabs/dummy-tab/dummy-tab.component';
import { DatatableGenericFormComponent } from './tabs/datatable-generic-form/datatable-generic-form.component';
import { TopHalfButtonComponent } from '../core-module/common/top-half-action/top-half-button/top-half-button.component';
import { InputLabelComponent } from './custom-forms/input-label/input-label.component';
import { ErrorStateComponent } from './custom-forms/error-state/error-state.component';
import { ApprovalButtonComponent } from '../core-module/common/top-half-action/approval-button/approval-button.component';
import { TicketPaneComponent } from '../common-side-pane/ticket-summary-pane/ticket-pane/ticket-pane.component';
import { TicketTimelineComponent } from '../tickets/ticket-timeline/ticket-timeline.component';
import { TicketSummaryPaneComponent } from '../common-side-pane/ticket-summary-pane/ticket-summary-pane.component';
import { CheckboxComponent } from './custom-forms/checkbox/checkbox.component';
import { PercentageCalculatorComponent } from './custom-forms/percentage-calculator/percentage-calculator.component';
import { DashboardDropdownComponent } from './custom-forms/dashboard-dropdown/dashboard-dropdown.component';
import { DashboardMutliSelectDropdownComponent } from './custom-forms/dashboard-multi-select-dropdown/dashboard-multi-select-dropdown.component';
import { YearRangePickerComponent } from './custom-forms/year-range-picker/year-range-picker.component';
import { MultiInputFieldsComponent } from './custom-forms/multi-input-fields/multi-input-fields.component';
import { FormatTimePipe } from '../_pipes/formatTime/format-time.pipe';

import { MultiStepProgressbarComponent } from './datatable/cell/multi-step-progressbar/multi-step-progressbar.component';
import { ContentTreeWrapperComponent } from './custom-forms/content-tree-wrapper/content-tree-wrapper.component';
import { ContentTreeComponent } from './custom-forms/content-tree-wrapper/content-tree/content-tree.component';
import { NotificationsPermissionsComponent } from './notifications-permissions/notifications-permissions.component';
import { MetaDataGridComponent } from './meta-data-grid/meta-data-grid.component';
import { GridContainerComponent } from './grid-container/grid-container/grid-container.component';
import { FormatTimeDifferencePipe } from '../_pipes/format-time-difference.pipe';
import { IconHtmlPipe } from './_pipes/icon-html/icon-html.pipe';

/* Creatives Components */ 
import { CreativesModalComponent } from '../shared-module/creatives/creatives-modal.component';
import { CreativesEmptyStateComponent } from './creatives/creatives-wizard-tab/creatives-empty-state/creatives-empty-state.component';
import { CreativesFooterComponent } from '../shared-module/creatives/creatives-footer/creatives-footer.component';
import { CreativesLinksComponent } from '../shared-module/creatives/creatives-links/creatives-links.component';
import { CreativesListComponent } from '../shared-module/creatives/creatives-list/creatives-list.component';
import { CreativesPreviewComponent } from './creatives/creatives-wizard-tab/creatives-preview/creatives-preview.component';
import { CreativesWizardTabComponent } from '../shared-module/creatives/creatives-wizard-tab/creatives-wizard-tab.component';

import { TextBoxEditorComponent } from './custom-forms/text-box-editor/text-box-editor.component';
import { FormatDatePipe } from '../_pipes/formatDate/format-date.pipe';

import { DatatableChartComponent } from './tabs/datatable-chart/datatable-chart.component';
import { ChartistModule } from 'ng-chartist';
import { ChartDetailsComponent } from './tabs/datatable-chart/chart-details/chart-details.component';
import { StackBarChartComponent } from './tabs/datatable-chart/stack-bar-chart/stack-bar-chart.component';
import { ClipboardDirective } from './_directive/clipboard.directive';
import { FormatNumberCommasPipe } from '../_pipes/formatNumberCommas/format-number-commas.pipe';
import { DrilldownToggleComponent } from './custom-forms/drilldown-toggle/drilldown-toggle.component';
import { PtpLinksComponent } from './custom-forms/ptp-links/ptp-links.component';
import { PaneTabsComponent } from './pane-tabs/pane-tabs.component';
import { BulkEditBtnComponent } from './bulk-edit/bulk-edit-btn/bulk-edit-btn.component';
import { BulkEditModalComponent } from './bulk-edit/bulk-edit-modal/bulk-edit-modal.component';
import { NgxOtpInputComponent } from './custom-forms/ngx-otp-input/ngx-otp-input.component';
import { PatternDirective } from './custom-forms/ngx-otp-input/pattern.directive';
import { SpecificLoaderComponent } from './specific-loader/specific-loader.component';
import { RightClickDropdownComponent } from './right-click-dropdown/right-click-dropdown.component';
@NgModule({
  declarations: [
    CommonDatatableComponent,
    CellComponent,
    PagerComponent,
    HeaderCellComponent,
    TypeIconPipe,
    StatusHTMLPipe,
    InputFieldsComponent,
    DateRangePickerComponent,
    TypeheadDropdownComponent,
    TextBoxComponent,
    ProgressChipsComponent,
    TagsComponent,
    FormatNumberPipe,
    DictToArrayPipe,
    FilterComponent,
    MultiSelectCheckboxDropdownComponent,
    SingleDatePickerComponent,
    SingleDatePickerWithTimePickerComponent,
    FormArrayComponent,
    MultiSelectTypeheadDropDownComponent,
    ColumnSelectionComponent,
    DownloadJSONComponent,
    TabsComponent,
    MultiSelectCheckboxComponent,
    ValueRangeComponent,
    NonAjaxSearchPipe,
    LineItemTargetingSummaryComponent,
    EllipsesDirective,
    ArrayExpandDirective,
    SimpleDropdownComponent,
    BooleanCheckboxComponent,
    KeyValueComponent,
    RadioComponent,
    DayPartComponent,
    TopHalfActionComponent,
    BreadcrumbCollapseDirective,
    MultiSelectCheckboxOptionsComponent,
    D3RevenueGraphComponent,
    FilterPipe,
    MultiSelectCheckboxDropdownSmallComponent,
    ClickOutsideDirective,
    SetRelativeHeightDirective,
    FormatCurrencyPipe,
    FileSizePipe,
    ComboDatepickerComponent,
    DateRangePipe,
    DateRangeTimePipe,
    TimePickerComponent,
    BackdropDirective,
    NumberFormatPipe,
    DayPartInputFieldsComponent,
    DayPartSelectDaysComponent,
    KeyValueInputFieldsComponent,
    KeyPartComponent,
    ValuePartComponent,
    VideoPositionComponent,
    VideoPositionInputFieldsComponent,
    VideoPositionSelectPodComponent,
    MultiselectDropdownPositionComponent,
    ReportsDownloadComponent,
    ComboFormDatepickerComponent,
    RadioComponent,
    ShareWithComponent,
    FocusOnShowDirective,
    ContextualReportsComponent,
    GlobalReportsComponent,
    ReportsHistoryComponent,
    ReportFormComponent,
    DropdownDirectionDirective,
    SelectTimeZoneComponent,
    SkeltonLoaderComponent,
    MonthPickerComponent,
    MonthRangePickerComponent,
    BottomHalfDirective,
    BasicDropdownComponent,
    TrackerPartComponent,
    UploadModalComponent,
    DatatableDocumentsComponent,
    UploadComponent,
    FilePreviewComponent,
    WizardComponent,
    WizardTabComponent,
    WizardSummaryPaneComponent,
    WizardFormPaneComponent,
    WizardBasicDetailsComponent,
    RateDetailsComponent,
    RateCardTreeComponent,
    RateMatrixModalComponent,
    WizardTargetingComponent,
    DiscountCalculatorComponent,
    TargetingComponent,
    DateRangePickerWithTimepickerComponent,
    LineItemDocumentsComponent,
    UploadButtonComponent,
    PageComponentActionDirective,
    FieldFocusDirective,
    SearchFocusDirective,
    TargetingComponent,
    ImageUploadComponent,
    ToggleFieldComponent,
    AlignValuesRightPipe,
    RevenueBreakdownWidgetComponent,
    ToggleComponent,
    TextAreaComponent,
    CreateButtonFormFieldComponent,
    ContactFieldComponent,
    MultiSelectCheckboxDropdownTogglableComponent,
    CommonFormComponent,
    DoubleClickFieldComponent,
    CommonTextFormatComponent,
    RevenueReconciledComponent,
    LeadMetadataComponent,
    DatatableDocumentsGenericComponent,
    ClientNameConventionPipe,
    DummyTabComponent,
    DatatableGenericFormComponent,
    TopHalfButtonComponent,
    ClientNameConventionPipe,
    InputLabelComponent,
    ErrorStateComponent,
    ApprovalButtonComponent,
    TicketPaneComponent,
    TicketTimelineComponent,
    TicketSummaryPaneComponent,
    CheckboxComponent,
    PercentageCalculatorComponent,
    DashboardDropdownComponent,
    DashboardMutliSelectDropdownComponent,
    YearRangePickerComponent,
    MultiInputFieldsComponent,
    FormatTimePipe,
    CreativesEmptyStateComponent,
    CreativesFooterComponent,
    CreativesLinksComponent,
    CreativesListComponent,
    CreativesPreviewComponent,
    CreativesModalComponent,
    CreativesWizardTabComponent,
    MultiStepProgressbarComponent,
    ContentTreeWrapperComponent,
    ContentTreeComponent,
    NotificationsPermissionsComponent,
    MetaDataGridComponent,
    GridContainerComponent,
    FormatTimeDifferencePipe,
    IconHtmlPipe,
    TextBoxEditorComponent,
    DatatableChartComponent,
    ChartDetailsComponent,
    StackBarChartComponent,
    ClipboardDirective,
    FormatDatePipe,
    FormatNumberCommasPipe,
    DrilldownToggleComponent,
    PtpLinksComponent,
    PaneTabsComponent,
    BulkEditBtnComponent,
    BulkEditModalComponent,
    NgxOtpInputComponent,
    PatternDirective,
    SpecificLoaderComponent,
    RightClickDropdownComponent
  ],
  imports: [
    CommonModule,
    NgxDatatableModule,
    ReactiveFormsModule,
    NgxFileDropModule,
    NgxDocViewerModule,
    ImageCropperModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    FormsModule,
    TreeModule,
    BsDropdownModule.forRoot(),
    TimepickerModule.forRoot(),
    RouterModule,
    TooltipModule.forRoot(),
    AccordionModule.forRoot(),
    ChartistModule
  ],
  exports: [
    TabsComponent,
    FilterComponent,
    InputFieldsComponent,
    UploadComponent,
    MultiSelectCheckboxDropdownSmallComponent,
    FormatNumberPipe,
    FilterComponent,
    FormArrayComponent,
    EllipsesDirective,
    ArrayExpandDirective,
    MultiSelectCheckboxDropdownSmallComponent,
    BreadcrumbCollapseDirective,
    D3RevenueGraphComponent,
    FilterPipe,
    ClickOutsideDirective,
    FormatCurrencyPipe,
    FileSizePipe,
    BackdropDirective,
    NumberFormatPipe,
    SetRelativeHeightDirective,
    ReportsDownloadComponent,
    FocusOnShowDirective,
    DropdownDirectionDirective,
    SkeltonLoaderComponent,
    BottomHalfDirective,
    SkeltonLoaderComponent,
    PageComponentActionDirective,
    FieldFocusDirective,
    SearchFocusDirective,
    LineItemTargetingSummaryComponent,
    WizardComponent,
    UploadModalComponent,
    RevenueBreakdownWidgetComponent,
    ToggleComponent,
    CommonFormComponent,
    TargetingComponent,
    DoubleClickFieldComponent,
    CommonDatatableComponent,
    TypeIconPipe,
    CommonTextFormatComponent,
    RevenueReconciledComponent,
    TypeIconPipe,
    DictToArrayPipe,
    LeadMetadataComponent,
    TopHalfActionComponent,
    StatusHTMLPipe,
    ClientNameConventionPipe,
    ApprovalButtonComponent,
    TicketPaneComponent,
    TicketTimelineComponent,
    TicketSummaryPaneComponent,
    FormatTimePipe,
    NotificationsPermissionsComponent,
    MetaDataGridComponent,
    GridContainerComponent,
    FormatTimeDifferencePipe,
    IconHtmlPipe,
    WizardBasicDetailsComponent,
    WizardTabComponent,
    ClipboardDirective,
    FormatDatePipe,
    FormatDatePipe,
    DrilldownToggleComponent,
    PaneTabsComponent,
    NgxOtpInputComponent,
    FormatNumberCommasPipe,
    SpecificLoaderComponent,
    RightClickDropdownComponent
  ],
  providers: [
    FormatNumberPipe,
    NonAjaxSearchPipe,
    BsModalRef,
    AlignValuesRightPipe,
    ClientNameConventionService,
    ClientNameConventionPipe,
    FormatTimePipe,
    NumberFormatPipe,
    FormatCurrencyPipe,
    FormatTimeDifferencePipe,
    DateRangeTimePipe,
    FileSizePipe,
    FormatDatePipe
  ],
})
export class SharedModuleModule { }
