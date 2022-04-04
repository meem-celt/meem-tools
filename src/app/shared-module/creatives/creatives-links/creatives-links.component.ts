import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges } from '@angular/core';
import { FormUtilService } from 'src/app/_services/form-util.service';
import * as _ from 'underscore';

@Component({
  selector: 'creatives-links',
  templateUrl: './creatives-links.component.html',
  styleUrls: ['./creatives-links.component.scss']
})
export class CreativesLinksComponent implements OnInit, OnChanges {
  @Output() createNewBlock = new EventEmitter<any>();
  @Input() isDatatable: boolean;
  @Input() hide: boolean;
  @Input() creativeFileFormats: any;
  @Input() name: string;
  acceptedFileFormats = '';

  constructor(private formUtilService: FormUtilService) { }

  ngOnInit(): void {
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.creativeFileFormats?.currentValue) {
      const format = changes.creativeFileFormats.currentValue;
      this.acceptedFileFormats = '.' + format.image.replace(/,/g,',.') + ',.' + format.video.replace(/,/g,',.');
    }
  }

  handleLinkClick(type: string) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(files: any) {
    for(let file of files?.files) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        file['url'] = reader.result;
      }
      this.createNewBlock.emit({ event: "asset", file: file });
    }
  }

  openModal() {
    let config = {
      type: 'creativesModal',
      key: this.name
    };
    this.formUtilService.setCreateEntityForm(config, false, {}, {});
  }
}
