import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { StatusService } from './status.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = 'LoopReady';
  protected readonly backend = toSignal(inject(StatusService).backendStatus(), {
    initialValue: 'CHECKING',
  });
}
