import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainSideNavChildComponent } from './main-side-nav-child.component';

describe('MainSideNavChildComponent', () => {
	let component: MainSideNavChildComponent;
	let fixture: ComponentFixture<MainSideNavChildComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MainSideNavChildComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MainSideNavChildComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
