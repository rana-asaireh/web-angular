import { Component, Input } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-career-fair-event-candidates',
	templateUrl: './career-fair-event-candidates.component.html',
	styleUrls: ['./career-fair-event-candidates.component.scss'],
})
export class CareerFairEventCandidatesComponent {
	@Input() candidates!: JobSeekers;
	@Input() displayFields: DynamicInput[] = [];
}
