import { Component, Input } from '@angular/core';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-assessment-process-log',
	templateUrl: './assessment-process-log.component.html',
	styleUrls: ['./assessment-process-log.component.scss'],
})
export class AssessmentProcessLogComponent {
	@Input() processLog!: ProcessLog;
}
