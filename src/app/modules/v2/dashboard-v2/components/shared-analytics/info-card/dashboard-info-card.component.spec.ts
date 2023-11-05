import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashBoardInfoCardComponent } from './dashboard-info-card.component';

describe('DashBoardInfoCardComponent', () => {
	let component: DashBoardInfoCardComponent;
	let fixture: ComponentFixture<DashBoardInfoCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DashBoardInfoCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DashBoardInfoCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
