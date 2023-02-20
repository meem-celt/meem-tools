import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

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
import { TabsComponent } from './tabs/tabs.component';
import { MultiSelectCheckboxComponent } from './custom-forms/multi-select-checkbox/multi-select-checkbox.component';
import { ValueRangeComponent } from './custom-forms/value-range/value-range.component';
import { NonAjaxSearchPipe } from './_pipes/nonAjaxSearch/non-ajax-search.pipe';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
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
import { ComboFormDatepickerComponent } from './custom-forms/combo-form-datepicker/combo-form-datepicker.component';
import { FocusOnShowDirective } from './_directive/appPrefixFocus/prefix-focus.directive';
import { DropdownDirectionDirective } from './_directive/dropdownDirection/dropdownDirection.directive';
import { SelectTimeZoneComponent } from './custom-forms/day-part/day-part-input-fields/select-time-zone/select-time-zone.component';
import { SkeltonLoaderComponent } from './_shared-utility/skelton-loader/skelton-loader.component';
import { MonthPickerComponent } from './custom-forms/month-picker/month-picker.component';
import { MonthRangePickerComponent } from './custom-forms/month-range-picker/month-range-picker.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { NumberFormatPipe } from '../_pipes/numberformat/number-format.pipe';
import { BasicDropdownComponent } from './custom-forms/basic-dropdown/basic-dropdown.component';
import { TrackerPartComponent } from './custom-forms/tracker-part/tracker-part/tracker-part.component';
import { DiscountCalculatorComponent } from './custom-forms/discount-calculator/discount-calculator.component';
import { TargetingComponent } from './tabs/targeting/targeting.component';
import { DateRangePickerWithTimepickerComponent } from './custom-forms/date-range-picker-with-timepicker/date-range-picker-with-timepicker.component';
import { SingleDatePickerWithTimePickerComponent } from './custom-forms/single-date-picker-with-timepicker/single-date-picker-with-timepicker.component';
import { UploadButtonComponent } from './custom-forms/upload-button/upload-button.component';
import { PageComponentActionDirective } from './_directive/pageComponentAction/page-component-action.directive';
import { UploadModalComponent } from './upload-modal/upload-modal.component';
import { DatatableDocumentsComponent } from './tabs/datatable-documents/datatable-documents.component';
import { UploadComponent } from './upload-modal/upload-component/upload-component.component';
import { FilePreviewComponent } from './file-preview/file-preview.component';
import { FieldFocusDirective } from './_directive/field-focus.directive';
import { SearchFocusDirective } from './_directive/search-focus.directive';
import { ImageUploadComponent } from './custom-forms/image-upload/image-upload.component';
import { ToggleFieldComponent } from './custom-forms/toggle-field/toggle-field.component';
import { AlignValuesRightPipe } from '../_pipes/alignValuesRight/align-values-right.pipe';
import { RevenueReconciledComponent } from '../revenue-drill-down/revenue-drill-down/revenue-reconciled/revenue-reconciled.component';
import { RevenueBreakdownWidgetComponent } from './charts/revenue-breakdown-widget/revenue-breakdown-widget.component';
import { TextAreaComponent } from './custom-forms/text-area/text-area.component';
import { CreateButtonFormFieldComponent } from './custom-forms/create-button-form-field/create-button-form-field.component';
import { ContactFieldComponent } from './custom-forms/contact-field/contact-field.component';
import { MultiSelectCheckboxDropdownTogglableComponent } from './custom-forms/multi-select-checkbox-dropdown-togglable/multi-select-checkbox-dropdown-togglable.component';
import { CommonFormComponent } from './common-form/common-form.component';
import { DoubleClickFieldComponent } from './double-click-field/double-click-field.component';
import { DatatableDocumentsGenericComponent } from './tabs/datatable-documents-generic/datatable-documents-generic.component';
import { NgxOtpInputService } from './custom-forms/ngx-otp-input/ngx-otp-input.service';
import { ClientNameConventionService } from '../_services/clientNameConvention.service';
import { ClientNameConventionPipe } from './_pipes/clientNameConvention/client-name-convention.pipe';
import { DummyTabComponent } from './tabs/dummy-tab/dummy-tab.component';
import { DatatableGenericFormComponent } from './tabs/datatable-generic-form/datatable-generic-form.component';
import { InputLabelComponent } from './custom-forms/input-label/input-label.component';
import { ErrorStateComponent } from './custom-forms/error-state/error-state.component';
import { CheckboxComponent } from './custom-forms/checkbox/checkbox.component';
import { PercentageCalculatorComponent } from './custom-forms/percentage-calculator/percentage-calculator.component';
import { DashboardDropdownComponent } from './custom-forms/dashboard-dropdown/dashboard-dropdown.component';
import { DashboardMutliSelectDropdownComponent } from './custom-forms/dashboard-multi-select-dropdown/dashboard-multi-select-dropdown.component';
import { YearPickerComponent } from './custom-forms/year-picker/year-picker.component';
import { YearRangePickerComponent } from './custom-forms/year-range-picker/year-range-picker.component';
import { FinancialYearPickerComponent } from './custom-forms/financial-year-picker/financial-year-picker.component';
import { MultiInputFieldsComponent } from './custom-forms/multi-input-fields/multi-input-fields.component';
import { FormatTimePipe } from '../_pipes/formatTime/format-time.pipe';

import { TopHalfActionComponent } from './top-half-action/top-half-action.component';
import { TopHalfButtonComponent } from './top-half-action/top-half-button/top-half-button.component';
import { ApprovalButtonComponent } from './top-half-action/approval-button/approval-button.component';

import { MultiStepProgressbarComponent } from './datatable/cell/multi-step-progressbar/multi-step-progressbar.component';
import { ContentTreeWrapperComponent } from './custom-forms/content-tree-wrapper/content-tree-wrapper.component';
import { ContentTreeComponent } from './custom-forms/content-tree-wrapper/content-tree/content-tree.component';
import { NotificationsPermissionsComponent } from './notifications-permissions/notifications-permissions.component';
import { MetaDataGridComponent } from './meta-data-grid/meta-data-grid.component';
import { GridContainerComponent } from './grid-container/grid-container/grid-container.component';
import { FormatTimeDifferencePipe } from '../_pipes/format-time-difference.pipe';
import { IconHtmlPipe } from './_pipes/icon-html/icon-html.pipe';

/* Creatives Components */ 
import { CreativesModalComponent } from './creatives/creatives-modal.component';
import { CreativesEmptyStateComponent } from './creatives/creatives-wizard-tab/creatives-empty-state/creatives-empty-state.component';
import { CreativesFooterComponent } from './creatives/creatives-footer/creatives-footer.component';
import { CreativesLinksComponent } from './creatives/creatives-links/creatives-links.component';
import { CreativesListComponent } from './creatives/creatives-list/creatives-list.component';
import { CreativesPreviewComponent } from './creatives/creatives-wizard-tab/creatives-preview/creatives-preview.component';
import { CreativesWizardTabComponent } from './creatives/creatives-wizard-tab/creatives-wizard-tab.component';
import { CreativesNewModalComponent } from './creatives-new/creatives-new-modal.component';

import { TextBoxEditorComponent } from './custom-forms/text-box-editor/text-box-editor.component';
import { FormatDatePipe } from '../_pipes/formatDate/format-date.pipe';

import { DatatableChartComponent } from './tabs/datatable-chart/datatable-chart.component';
import { ChartistModule } from 'ng-chartist';
import { ChartDetailsComponent } from './tabs/datatable-chart/chart-details/chart-details.component';
import { StackBarChartComponent } from './tabs/datatable-chart/stack-bar-chart/stack-bar-chart.component';
import { ClipboardDirective } from './_directive/clipboard.directive';
import { FormatNumberCommasPipe } from '../_pipes/formatNumberCommas/format-number-commas.pipe';
import { ParentComponent } from './parent/parent.component';
import { TargetingSummaryComponent } from './targeting-summary/targeting-summary.component';
import { DrilldownToggleComponent } from './custom-forms/drilldown-toggle/drilldown-toggle.component';
import { PtpLinksComponent } from './custom-forms/ptp-links/ptp-links.component';
import { PaneTabsComponent } from './pane-tabs/pane-tabs.component';
import { BulkEditBtnComponent } from './datatable/bulk-edit-btn/bulk-edit-btn.component';
import { BulkEditModalComponent } from './bulk-edit-modal/bulk-edit-modal.component';
import { NgxOtpInputComponent } from './custom-forms/ngx-otp-input/ngx-otp-input.component';
import { PatternDirective } from './custom-forms/ngx-otp-input/pattern.directive';
import { DatatableToggleComponent } from './datatable/cell/datatable-toggle/datatable-toggle.component';
import { SpecificLoaderComponent } from './specific-loader/specific-loader.component';
import { RightClickDropdownComponent } from './right-click-dropdown/right-click-dropdown.component';
import { TerminologyComponent } from './Terminology/terminology.component';
import { FormatNumberCommasDirective } from './_directive/format-number-commas/format-number-commas.directive';
import { CampaignSummaryPaneComponent } from '../shared-module/campaign-summary-pane/campaign-summary-pane.component';
import { EntityOptionsComponent } from '../shared-module/entity-options/entity-options.component';
import { CommonDropdownComponent } from './common-dropdown/common-dropdown.component';
import { LoaderComponent } from './loader/loader.component';
import { PopupInfoComponent } from './popup-info/popup-info.component';
import { MultiDatepickerComponent } from './custom-forms/multi-datepicker/multi-datepicker.component';
import { DynamicColumnsComponent } from './datatable/dynamic-columns/dynamic-columns.component';
import { FileIngestionSystemComponent } from './file-ingestion-system/file-ingestion-system.component';
import { FileHistoryComponent } from './file-ingestion-system/file-history/file-history.component';
import { HistoryComponent } from './file-ingestion-system/file-history/history/history.component';
import { SimpleDatatableComponent } from './simple-datatable/simple-datatable.component';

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
    EllipsesDirective,
    SimpleDropdownComponent,
    BooleanCheckboxComponent,
    KeyValueComponent,
    RadioComponent,
    DayPartComponent,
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
    ComboFormDatepickerComponent,
    RadioComponent,
    FocusOnShowDirective,
    DropdownDirectionDirective,
    SelectTimeZoneComponent,
    SkeltonLoaderComponent,
    MonthPickerComponent,
    MonthRangePickerComponent,
    BasicDropdownComponent,
    TrackerPartComponent,
    UploadModalComponent,
    DatatableDocumentsComponent,
    UploadComponent,
    FilePreviewComponent,
    DiscountCalculatorComponent,
    TargetingComponent,
    DateRangePickerWithTimepickerComponent,
    UploadButtonComponent,
    PageComponentActionDirective,
    FieldFocusDirective,
    SearchFocusDirective,
    TargetingComponent,
    ImageUploadComponent,
    ToggleFieldComponent,
    AlignValuesRightPipe,
    RevenueBreakdownWidgetComponent,
    TextAreaComponent,
    CreateButtonFormFieldComponent,
    ContactFieldComponent,
    MultiSelectCheckboxDropdownTogglableComponent,
    CommonFormComponent,
    DoubleClickFieldComponent,
    RevenueReconciledComponent,
    DatatableDocumentsGenericComponent,
    ClientNameConventionPipe,
    DummyTabComponent,
    DatatableGenericFormComponent,
    ClientNameConventionPipe,
    InputLabelComponent,
    ErrorStateComponent,
    CheckboxComponent,
    PercentageCalculatorComponent,
    DashboardDropdownComponent,
    DashboardMutliSelectDropdownComponent,
    YearPickerComponent,
    YearRangePickerComponent,
    FinancialYearPickerComponent,
    MultiInputFieldsComponent,
    FormatTimePipe,
    CreativesEmptyStateComponent,
    CreativesFooterComponent,
    CreativesLinksComponent,
    CreativesListComponent,
    CreativesPreviewComponent,
    CreativesModalComponent,
    CreativesWizardTabComponent,
    CreativesNewModalComponent,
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
    TopHalfActionComponent,
    TopHalfButtonComponent,
    ApprovalButtonComponent,
    ClipboardDirective,
    FormatDatePipe,
    FormatNumberCommasPipe,
    ParentComponent,
    TargetingSummaryComponent,
    DrilldownToggleComponent,
    PtpLinksComponent,
    PaneTabsComponent,
    BulkEditBtnComponent,
    BulkEditModalComponent,
    NgxOtpInputComponent,
    PatternDirective,
    DatatableToggleComponent,
    SpecificLoaderComponent,
    RightClickDropdownComponent,
    TerminologyComponent,
    FormatNumberCommasDirective,
    CampaignSummaryPaneComponent,
    EntityOptionsComponent,
    CommonDropdownComponent,
    LoaderComponent,
    PopupInfoComponent,
    MultiDatepickerComponent,
    DynamicColumnsComponent,
    FileIngestionSystemComponent,
    FileHistoryComponent,
    HistoryComponent,
    SimpleDatatableComponent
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
    FocusOnShowDirective,
    DropdownDirectionDirective,
    SkeltonLoaderComponent,
    SkeltonLoaderComponent,
    PageComponentActionDirective,
    FieldFocusDirective,
    SearchFocusDirective,
    UploadModalComponent,
    RevenueBreakdownWidgetComponent,
    CommonFormComponent,
    TargetingComponent,
    DoubleClickFieldComponent,
    CommonDatatableComponent,
    TypeIconPipe,
    RevenueReconciledComponent,
    DictToArrayPipe,
    StatusHTMLPipe,
    ClientNameConventionPipe,
    FormatTimePipe,
    NotificationsPermissionsComponent,
    MetaDataGridComponent,
    GridContainerComponent,
    FormatTimeDifferencePipe,
    IconHtmlPipe,
    ClipboardDirective,
    TopHalfActionComponent,
    TargetingSummaryComponent,
    FormatDatePipe,
    FormatDatePipe,
    DrilldownToggleComponent,
    PaneTabsComponent,
    NgxOtpInputComponent,
    FormatNumberCommasPipe,
    SpecificLoaderComponent,
    RightClickDropdownComponent,
    CampaignSummaryPaneComponent,
    EntityOptionsComponent,
    DatatableToggleComponent,
    CommonDropdownComponent,
    LoaderComponent,
    PopupInfoComponent,
    FileIngestionSystemComponent,
    SimpleDatatableComponent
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
    FormatDatePipe,
    FormatNumberCommasPipe,
    NgxOtpInputService
  ],
})
export class SharedModuleModule { }
