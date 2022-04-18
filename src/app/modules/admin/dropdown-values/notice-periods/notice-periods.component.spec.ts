import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoticePeriodsComponent } from './notice-periods.component';

describe('NoticePeriodsComponent', () => {
	let component: NoticePeriodsComponent;
	let fixture: ComponentFixture<NoticePeriodsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NoticePeriodsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(NoticePeriodsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
