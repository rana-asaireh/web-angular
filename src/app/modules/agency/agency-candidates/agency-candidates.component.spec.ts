import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyCandidatesComponent } from './agency-candidates.component';

describe('AgencyCandidatesComponent', () => {
	let component: AgencyCandidatesComponent;
	let fixture: ComponentFixture<AgencyCandidatesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyCandidatesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyCandidatesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
