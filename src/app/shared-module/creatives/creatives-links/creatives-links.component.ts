import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { UtilsService } from 'src/app/_services/utils.service';
import * as _ from 'underscore';

@Component({
  selector: 'creatives-links',
  templateUrl: './creatives-links.component.html',
  styleUrls: ['./creatives-links.component.scss']
})
export class CreativesLinksComponent implements OnInit {
  @Output() createNewBlock = new EventEmitter<any>();
  @Input() isDatatable: boolean;
  @Input() hide: boolean;
  @Input() creativeFileFormats: any;
  @Input() maxUploadSize: number = 0;
  @Input() name: string;
  @Input() adserver: string;
  @Input() environmentType: string;
  acceptedFileFormats = '';
  showLink = true;
  showFile = true;

  constructor(private utilService: UtilsService, private formUtilService: FormUtilService, private service: ApiService, private fileSizePipe: FileSizePipe) { }

  ngOnInit(): void {
    if (this.adserver == 'DFP' && this.environmentType) {
      if (this.environmentType == 'BROWSER') {
        this.showLink = false;
      }
      if (this.environmentType == 'VIDEO_PLAYER') {
        this.showFile = false;
      }
    }
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
    this.acceptedFileFormats = '.';
    for (let key in this.creativeFileFormats) {
      this.acceptedFileFormats += this.creativeFileFormats[key].replace(/,/g, ',.') + ',.';
    }
    this.acceptedFileFormats = this.acceptedFileFormats.slice(0, -2);

    // Get max file upload size, if configured. 
    this.service.getConstants().subscribe(result => {
      const DATA_UPLOAD_MAX_MEMORY_SIZE = result.find(el => el['DATA_UPLOAD_MAX_MEMORY_SIZE']) ? result.find(el => el['DATA_UPLOAD_MAX_MEMORY_SIZE'])['DATA_UPLOAD_MAX_MEMORY_SIZE'] : [];
      if (DATA_UPLOAD_MAX_MEMORY_SIZE && DATA_UPLOAD_MAX_MEMORY_SIZE.length > 0) {
        this.maxUploadSize = DATA_UPLOAD_MAX_MEMORY_SIZE.find(item => item['id'] === 'DATA_UPLOAD_MAX_MEMORY_SIZE') ? DATA_UPLOAD_MAX_MEMORY_SIZE.find(item => item['id'] === 'DATA_UPLOAD_MAX_MEMORY_SIZE')['name'] : 0;
        if (!this.maxUploadSize) {
          this.maxUploadSize = 0;
        }
      }
    });
  }

  handleLinkClick(type: string) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(files: any) {
    let deleteIds = [];
    for (let index = 0; index < files.files.length; index++) {
      let file = files.files[index]

      if (file.size > this.maxUploadSize && this.maxUploadSize) {
        deleteIds.push(index);
        this.utilService.setToast(`File size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`, 'error');
      } else if (this.utilService.isFileAllowed(file.name, this.acceptedFileFormats.split(','))) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
          files.files[index]['file'] = reader.result;
        }
      } else {
        deleteIds.push(index);
        this.utilService.setToast('Allowed file types are ' + this.acceptedFileFormats.replace(/,/g, ', '), 'error');
      }
    }

    let fileList = [...files.files]

    if (deleteIds.length) {
      deleteIds.forEach(id => {
        fileList.splice(id, 1);
      });
    }
    
    this.createNewBlock.emit({ event: "asset", files: fileList });
  }

  openModal() {
    let config = {
      type: 'creativesModal',
      key: this.name
    };
    this.formUtilService.setCreateEntityForm(config, false, {}, {});
  }
}
