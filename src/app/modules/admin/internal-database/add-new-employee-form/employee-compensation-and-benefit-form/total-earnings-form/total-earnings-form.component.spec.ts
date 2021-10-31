import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalEarningsFormComponent } from './total-earnings-form.component';

describe('TotalEarningsFormComponent', () => {
	let component: TotalEarningsFormComponent;
	let fixture: ComponentFixture<TotalEarningsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TotalEarningsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TotalEarningsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
