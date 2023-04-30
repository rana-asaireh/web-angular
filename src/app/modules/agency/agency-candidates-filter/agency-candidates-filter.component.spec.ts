import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyCandidatesFilterComponent } from './agency-candidates-filter.component';

describe('AgencyCandidatesFilterComponent', () => {
	let component: AgencyCandidatesFilterComponent;
	let fixture: ComponentFixture<AgencyCandidatesFilterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyCandidatesFilterComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyCandidatesFilterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
