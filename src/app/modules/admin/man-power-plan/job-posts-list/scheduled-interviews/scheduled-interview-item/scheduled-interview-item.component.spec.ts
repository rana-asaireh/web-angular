import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScheduledInterviewItemComponent } from './scheduled-interview-item.component';

describe('ScheduledInterviewItemComponent', () => {
	let component: ScheduledInterviewItemComponent;
	let fixture: ComponentFixture<ScheduledInterviewItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ScheduledInterviewItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ScheduledInterviewItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
