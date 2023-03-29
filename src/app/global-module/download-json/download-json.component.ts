import { Component, TemplateRef, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import { BsModalService } from 'ngx-bootstrap/modal';
import { format } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-download-json',
  templateUrl: './download-json.component.html',
  styleUrls: ['./download-json.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DownloadJSONComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog: TemplateRef<any>;
  title: string;
  timely: string;
  downloadForm: UntypedFormGroup;
  dialogSubcription: Subscription;
  dataSubcription: Subscription;
  dataDownloadObservable: Observable<any>;
  columns: any[];
  showDropDown = false;
  fileTypeOptions = [
    { label: '.csv', value: 'csv' },
    { label: '.xls', value: 'xls' }
  ];

  constructor(private modalService: BsModalService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
    this.dialogSubcription = this.dataShare.getDownloadPopupState().subscribe(dialog => {
      if (dialog) {
        if (dialog == 'close') {
          if (document.getElementsByClassName('modal-popup')?.length) {
            this.closeAndDestroy();
          }
        } else {
          this.modalService.show(this.confirmDialog, { id: 101, class: 'modal-popup modal-dialog-centered modal-md', backdrop: 'static', keyboard: false });
          document.getElementsByClassName('modal-popup')[0].parentElement.style.zIndex = '1055';
          if (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.className.includes('modal-backdrop')) {
            (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).style.zIndex = '1054';
          } else {
            (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.zIndex = '1054';
          }
          this.title = dialog['title'];
          this.columns = dialog?.['columns'];
          this.dataDownloadObservable = dialog['dataDownloadObservable'];
          this.createForm();
        }
      }
    });
  }

  handleClick(value: string) {
    this.downloadForm.controls.format.setValue(value);
    this.showDropDown = false;
  }

  createForm() {
    let currentDate = format(new Date(), 'ddMMMyy');
    let currentTime = format(new Date(), 'HH:mm:ss');

    this.downloadForm = new UntypedFormGroup({
      file_name: new UntypedFormControl(this.title + '_' + currentDate + '_' + currentTime, [Validators.required]),
      format: new UntypedFormControl('csv', [Validators.required])
    });
  }

  downloadFile(data: any) {
    let newBlob = new Blob([data]);
    // For other browsers: 
    // Create a link pointing to the ObjectURL containing the blob.
    const downloadData = window.URL.createObjectURL(newBlob);
    const value = this.downloadForm.value;
    let link = document.createElement('a');
    link.href = downloadData;
    link.download = `${value.file_name}.${value.format}`;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(() => {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(data);
      link.remove();
    }, 100);
    this.closeAndDestroy();
    this.utilService.clearToast();
    this.utilService.setToast('Downloaded successfully');
  }

  download() {
    if (this.downloadForm.valid) {
      this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div><span class="ml-2 d-color sbh-14">The report is being generated &nbsp;&nbsp; </span><span class="t-14 l-color">' + this.title + '</span>' });
      this.dataSubcription = this.dataDownloadObservable.subscribe(result => {
        let data: string;
        if (this.columns?.length) {
          let time_dimension = this.timely ? (this.timely.substring(0, 1) + this.timely.substring(1)) : '';
          result = [
            this.columns.map((column: any) => column.name == 'time_dimension' ? time_dimension : column.name),
              ...result.map((row: any) => {
                  let output = [];
                  this.columns.forEach((column: any) => output.push(this.formatDownloadData(row[column.key == 'time_dimension' ? this.timely : column.key], column?.type, this.timely)));
                  return output;
              })
          ];
          if (this.downloadForm.value.format == 'csv') {
            data = result.map((e: string[]) => e.join(',')).join('\n');
          } else {
            data = this.convertToXlsxData(result);
          }
        } else {
          data = result;
        }
        this.downloadFile(data);
        this.mixPanelDataTableDownloadEvent(true);
        this.dataSubcription.unsubscribe();
      });
    }
  }

  convertToXlsxData(data: string[][]) {
    let xlsxData = '';
    xlsxData += '<?xml version="1.0"?>\n';
    xlsxData += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n';
    xlsxData += ' xmlns:o="urn:schemas-microsoft-com:office:office"\n';
    xlsxData += ' xmlns:x="urn:schemas-microsoft-com:office:excel"\n';
    xlsxData += ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\n';
    xlsxData += ' xmlns:html="http://www.w3.org/TR/REC-html40">\n';
    xlsxData += ' <Worksheet ss:Name="Sheet1">\n';
    xlsxData += '  <Table>\n';
  
    for (let i = 0; i < data.length; i++) {
      xlsxData += '   <Row>\n';
      for (let j = 0; j < data[i].length; j++) {
        xlsxData += '    <Cell><Data ss:Type="String">' + data[i][j] + '</Data></Cell>\n';
      }
      xlsxData += '   </Row>\n';
    }
  
    xlsxData += '  </Table>\n';
    xlsxData += ' </Worksheet>\n';
    xlsxData += '</Workbook>\n';
  
    return xlsxData;
  }
  
  formatDownloadData(value: any, type: string, timely: string) {
    if (!type) {
      return value;
    }
    if (type == 'percentage') {
      return Number(value.toFixed(2)) + ' %'
    } else if (type == 'date') {
      return format(new Date(value), "dd MMM '\''") + format(new Date(value), "yy");
    } else if (type == 'time_dimension') {
      if (timely == 'month') {
        return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
      } else if (timely == 'year') {
        return format(new Date(value), "yyyy");
      } else {
        return format(new Date(value), "dd MMM");
      }
    }
  }

  closeAndDestroy() {
    if ((document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
      (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
    } else {
      (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
    }
    this.modalService.hide(101);
  }

  // Function for Mixpanel Tracking
  mixPanelDataTableDownloadEvent(success: boolean) {
    this.mixpanelService.dataTableActions('Download', success);
  }
}
