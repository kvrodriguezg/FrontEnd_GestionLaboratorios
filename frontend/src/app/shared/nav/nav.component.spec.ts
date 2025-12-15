import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavComponent } from './nav.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';

describe('NavComponent', () => {
  let component: NavComponent;
  let fixture: ComponentFixture<NavComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const rSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      declarations: [NavComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [{ provide: Router, useValue: rSpy }]
    });
    fixture = TestBed.createComponent(NavComponent);
    component = fixture.componentInstance;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with no session', () => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    component.ngOnInit();
    expect(component.sesion).toBeNull();
    expect(component.esAdmin).toBeFalse();
    expect(component.esNormal).toBeFalse();
  });

  it('should initialize with normal session', () => {
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify({ logueado: true, tipo: 'normal' }));
    component.ngOnInit();
    expect(component.sesion).toBeTruthy();
    expect(component.esAdmin).toBeFalse();
    expect(component.esNormal).toBeTrue();
  });

  it('should initialize with admin session', () => {
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify({ logueado: true, tipo: 'admin' }));
    component.ngOnInit();
    expect(component.sesion).toBeTruthy();
    expect(component.esAdmin).toBeTrue();
    expect(component.esNormal).toBeFalse();
  });

  it('should logout correctly', () => {
    spyOn(localStorage, 'removeItem');
    component.cerrarSesion();

    expect(localStorage.removeItem).toHaveBeenCalledWith('sesion');
    expect(component.sesion).toBeNull();
    expect(component.esAdmin).toBeFalse();
    expect(component.esNormal).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });
});
