import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReloadModalComponent } from './reload-modal.component';

describe('ReloadModalComponent', () => {
	let component: ReloadModalComponent;
	let fixture: ComponentFixture<ReloadModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ReloadModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ReloadModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
