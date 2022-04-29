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
  showPlaceholder = true;
  showFile = true;

  constructor(private util: UtilsService, private formUtilService: FormUtilService, private service: ApiService, private fileSizePipe: FileSizePipe) { }

  ngOnInit(): void {
    if (this.adserver == 'DFP') {
      this.showPlaceholder = false;
      if (this.environmentType) {
        if (this.environmentType == 'BROWSER') {
          this.showLink = false;
        }
        if (this.environmentType == 'VIDEO_PLAYER') {
          this.showFile = false;
        }
      }
    }
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
    this.acceptedFileFormats = '.';
    for (let key in this.creativeFileFormats) {
      this.acceptedFileFormats += this.creativeFileFormats[key].replace(/,/g, ',.') + ',.';
    }
    this.acceptedFileFormats.slice(0, -2);

    // Get max file upload size, if configured. 
    this.service.getConstants().subscribe(result => {
      const DATA_UPLOAD_MAX_MEMORY_SIZE = result.find(el => el['DATA_UPLOAD_MAX_MEMORY_SIZE']) ? result.find(el => el['DATA_UPLOAD_MAX_MEMORY_SIZE'])['DATA_UPLOAD_MAX_MEMORY_SIZE'] : [];
      if (DATA_UPLOAD_MAX_MEMORY_SIZE) {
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
    let file_size_exceeded_counter = 0;
    for (let index = 0; index < files?.files.length; index++) {
      const file = files.files[index]
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        if (file.size > this.maxUploadSize && this.maxUploadSize) {
          file_size_exceeded_counter++;
          files.files.pop(index);
          return;
        }
        file['file'] = reader.result;
      }
    }

    if (file_size_exceeded_counter) {
      this.util.setToast(`${file_size_exceeded_counter} creative${file_size_exceeded_counter > 1 ? 's' : ''} cannot be uploaded as the file size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`, 'error');
    }

    this.createNewBlock.emit({ event: "asset", files: files?.files });
  }

  openModal() {
    let config = {
      type: 'creativesModal',
      key: this.name
    };
    this.formUtilService.setCreateEntityForm(config, false, {}, {});
  }
}
