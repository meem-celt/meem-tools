import { TestBed, inject } from '@angular/core/testing';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { ClientNameConventionPipe } from './client-name-convention.pipe';

describe('ClientNameConventionPipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ClientNameConventionService
    ]
  }));

  it('create an instance', inject ([ClientNameConventionService], (service: ClientNameConventionService) => {
    const pipe = new ClientNameConventionPipe(service);
    expect(pipe).toBeTruthy();
  }));
});
