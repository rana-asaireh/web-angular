import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScheduledInterviewsV2Component } from './scheduled-interviews-v2.component';

describe('ScheduledInterviewsV2Component', () => {
	let component: ScheduledInterviewsV2Component;
	let fixture: ComponentFixture<ScheduledInterviewsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ScheduledInterviewsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ScheduledInterviewsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
