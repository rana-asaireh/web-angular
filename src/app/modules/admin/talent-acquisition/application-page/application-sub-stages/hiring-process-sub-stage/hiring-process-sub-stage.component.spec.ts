import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HiringProcessSubStageComponent } from './hiring-process-sub-stage.component';

describe('HiringProcessSubStageComponent', () => {
	let component: HiringProcessSubStageComponent;
	let fixture: ComponentFixture<HiringProcessSubStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HiringProcessSubStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(HiringProcessSubStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
