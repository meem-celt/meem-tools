import { Component, Input } from '@angular/core';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';

@Component({
  selector: 'app-tiles',
  templateUrl: './tiles.component.html',
  styleUrls: ['./tiles.component.scss']
})
export class TilesComponent {
  @Input() goalPushComponent;
  @Input() context;
  @Input() data;

  constructor(private errorsHandling: ErrorHandlingService) {}

  openErrorState() {
    this.errorsHandling.open();
  }
}
