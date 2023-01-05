import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-common-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss']
})
export class LoaderComponent {
  @Input() global = false;
  @Input() position: number;
  @Input() size: number;
  @Input() text: string;
}
