import { Component, Input } from '@angular/core';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-interview-process-log',
	templateUrl: './interview-process-log.component.html',
	styleUrls: ['./interview-process-log.component.scss'],
})
export class InterviewProcessLogComponent {
	@Input() processLog!: ProcessLog;
}
