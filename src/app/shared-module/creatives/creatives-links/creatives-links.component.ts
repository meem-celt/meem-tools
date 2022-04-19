import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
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
  acceptedFileFormats = '';

  constructor(private formUtilService: FormUtilService, private preferences: PrefrencesService) { }

  ngOnInit(): void {
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
    this.acceptedFileFormats = '.';
    for (let key in this.creativeFileFormats) {
      this.acceptedFileFormats += this.creativeFileFormats[key].replace(/,/g, ',.') + ',.'
    }
    this.acceptedFileFormats.slice(0, -2);

    // Get max file upload size, if configured. 
    this.preferences.getPreferences().subscribe(result => {
      const max_upload_size = result.findIndex(x => x['name'] === "max_upload_size");
      if (result[max_upload_size]) {
        this.maxUploadSize = result[max_upload_size]['value'];
      }
    });
  }

  handleLinkClick(type: string) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(files: any) {
    for (let file of files?.files) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        file['file'] = reader.result;
      }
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
