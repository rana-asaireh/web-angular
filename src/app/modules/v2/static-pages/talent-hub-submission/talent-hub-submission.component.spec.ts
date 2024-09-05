import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TalentHubSubmissionComponent } from './talent-hub-submission.component';

describe('TalentHubSubmissionComponent', () => {
	let component: TalentHubSubmissionComponent;
	let fixture: ComponentFixture<TalentHubSubmissionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TalentHubSubmissionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TalentHubSubmissionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
