import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyCandidateModalComponent } from './agency-candidate-modal.component';

describe('AgencyCandidateModalComponent', () => {
	let component: AgencyCandidateModalComponent;
	let fixture: ComponentFixture<AgencyCandidateModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyCandidateModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyCandidateModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
