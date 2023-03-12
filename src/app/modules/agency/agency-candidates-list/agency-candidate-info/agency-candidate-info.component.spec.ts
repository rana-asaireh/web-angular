import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyCandidateInfoComponent } from './agency-candidate-info.component';

describe('AgencyCandidateInfoComponent', () => {
	let component: AgencyCandidateInfoComponent;
	let fixture: ComponentFixture<AgencyCandidateInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyCandidateInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyCandidateInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
