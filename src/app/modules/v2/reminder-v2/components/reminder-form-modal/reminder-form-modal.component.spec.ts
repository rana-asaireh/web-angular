import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReminderFormModalComponent } from './reminder-form-modal.component';

describe('ReminderFormModalComponent', () => {
	let component: ReminderFormModalComponent;
	let fixture: ComponentFixture<ReminderFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ReminderFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ReminderFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
