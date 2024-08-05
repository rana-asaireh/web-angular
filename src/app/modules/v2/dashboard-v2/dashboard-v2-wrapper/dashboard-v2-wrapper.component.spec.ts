import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardV2WrapperComponent } from './dashboard-v2-wrapper.component';

describe('DashboardV2WrapperComponent', () => {
	let component: DashboardV2WrapperComponent;
	let fixture: ComponentFixture<DashboardV2WrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DashboardV2WrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DashboardV2WrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
