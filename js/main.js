document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Sticky Header scroll effect
  const header = document.querySelector('header');
  const scrollThreshold = 50;

  window.addEventListener('scroll', () => {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 2. Mobile Nav Hamburger Toggle
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = navToggle.querySelector('i');
      if (icon) {
        if (navMenu.classList.contains('active')) {
          icon.classList.remove('lucide-menu');
          icon.classList.add('lucide-x');
        } else {
          icon.classList.remove('lucide-x');
          icon.classList.add('lucide-menu');
        }
      }
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = navToggle.querySelector('i');
        if (icon) {
          icon.classList.remove('lucide-x');
          icon.classList.add('lucide-menu');
        }
      });
    });
  }

  // 3. Scroll Spy (Active nav link highlighting)
  const sections = document.querySelectorAll('section[id]');
  
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    const headerHeight = header.offsetHeight + 20;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - headerHeight;
      const sectionId = current.getAttribute('id');
      const targetNavLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

      if (targetNavLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(link => link.classList.remove('active'));
          targetNavLink.classList.add('active');
        } else {
          targetNavLink.classList.remove('active');
        }
      }
    });
  });

  // 4. Fleet Tabs switcher
  const tabButtons = document.querySelectorAll('.tab-btn');
  const fleetCards = document.querySelectorAll('.fleet-card');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetFleet = btn.getAttribute('data-fleet');
      
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      fleetCards.forEach(card => {
        if (card.getAttribute('id') === `fleet-${targetFleet}`) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      });
    });
  });

  // 5. Testimonial Slider (Standard CSS translation shift)
  const slider = document.querySelector('.testimonials-slider');
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('prevSlide');
  const nextBtn = document.getElementById('nextSlide');
  const dotsContainer = document.querySelector('.slider-dots');
  
  let currentSlide = 0;
  let autoplayInterval;
  const slideCount = slides.length;

  if (slider && slideCount > 0) {
    for (let i = 0; i < slideCount; i++) {
      const dot = document.createElement('div');
      dot.classList.add('dot');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }

    const dots = document.querySelectorAll('.dot');

    function updateSliderPosition() {
      slider.style.transform = `translateX(-${currentSlide * 100}%)`;
      dots.forEach((dot, index) => {
        if (index === currentSlide) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    function goToSlide(index) {
      currentSlide = index;
      updateSliderPosition();
      resetAutoplay();
    }

    function nextSlideFunc() {
      currentSlide = (currentSlide + 1) % slideCount;
      updateSliderPosition();
    }

    function prevSlideFunc() {
      currentSlide = (currentSlide - 1 + slideCount) % slideCount;
      updateSliderPosition();
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlideFunc(); resetAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlideFunc(); resetAutoplay(); });

    function startAutoplay() {
      autoplayInterval = setInterval(nextSlideFunc, 6000);
    }

    function resetAutoplay() {
      clearInterval(autoplayInterval);
      startAutoplay();
    }

    startAutoplay();
  }

  // 6. Gallery Lightbox Modal
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  if (lightbox && galleryItems.length > 0) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const title = item.querySelector('.gallery-overlay h3').textContent;
        const region = item.querySelector('.gallery-overlay p').textContent;

        if (img && lightboxImg) {
          lightboxImg.src = img.src;
          lightboxCaption.textContent = `${title} - ${region}`;
          lightbox.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('active');
      document.body.style.overflow = 'auto';
    };

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  // 7. Interactive Booking Form & Quick Book Pre-fill
  const contactForm = document.getElementById('bookingForm');
  const quickBookForm = document.getElementById('quickBookForm');
  const toastMsg = document.getElementById('toastMsg');

  window.selectVehicleForBooking = function(vehicleName) {
    const vehicleField = document.getElementById('contactVehicle');
    const messageField = document.getElementById('contactMessage');
    
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }

    if (vehicleField) {
      let val = 'Unsure';
      if (vehicleName.includes('Sedan')) val = 'Sedan';
      else if (vehicleName.includes('SUV')) val = 'SUV';
      else if (vehicleName.includes('Innova')) val = 'Innova';
      else if (vehicleName.includes('Tempo')) val = 'Tempo Traveller';
      else if (vehicleName.includes('Mini Bus') || vehicleName.includes('Mini')) val = 'Mini Bus';
      
      vehicleField.value = val;
    }

    if (messageField) {
      messageField.value = `Hi, I would like to book the ${vehicleName} for my journey. Please provide pricing and availability.`;
    }
    
    const nameField = document.getElementById('contactName');
    if (nameField) {
      setTimeout(() => nameField.focus(), 800);
    }
  };

  window.selectServiceForBooking = function(serviceName) {
    const serviceField = document.getElementById('contactService');
    
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }

    if (serviceField) {
      serviceField.value = serviceName;
    }
    
    const nameField = document.getElementById('contactName');
    if (nameField) {
      setTimeout(() => nameField.focus(), 800);
    }
  };

  function showSuccessToast(message) {
    if (toastMsg) {
      const textNode = toastMsg.querySelector('span') || toastMsg;
      textNode.textContent = message;
      toastMsg.classList.add('active');
      setTimeout(() => {
        toastMsg.classList.remove('active');
      }, 5000);
    }
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contactName').value;
      const phone = document.getElementById('contactPhone').value;
      const pickup = document.getElementById('contactPickup').value;
      const destination = document.getElementById('contactDestination').value;
      const date = document.getElementById('contactDate').value;
      const service = document.getElementById('contactService').value;
      const vehicle = document.getElementById('contactVehicle').value;
      const message = document.getElementById('contactMessage').value;

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="lucide-loader-2 animate-spin"></i> Submitting...';

      fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, phone, pickup, destination, date, service, vehicle, message })
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to submit booking inquiry');
        }
        return response.json();
      })
      .then(data => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        contactForm.reset();
        showSuccessToast(`Thank you, ${data.name}! Your booking request (ID: ${data.id}) to ${data.destination} has been sent. We will call you shortly.`);
      })
      .catch(error => {
        console.error('Error submitting booking:', error);
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        alert('There was an error submitting your booking request. Please try again or call us directly.');
      });
    });
  }

  if (quickBookForm) {
    quickBookForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const pickup = document.getElementById('quickPickup').value;
      const destination = document.getElementById('quickDestination').value;
      const date = document.getElementById('quickDate').value;
      const vehicle = document.getElementById('quickVehicle').value;

      const contactPickup = document.getElementById('contactPickup');
      const contactDestination = document.getElementById('contactDestination');
      const contactDate = document.getElementById('contactDate');
      const contactMessage = document.getElementById('contactMessage');

      if (contactPickup) contactPickup.value = pickup;
      if (contactDestination) contactDestination.value = destination;
      if (contactDate) contactDate.value = date;
      if (contactMessage) {
        contactMessage.value = `Interested in renting a ${vehicle} from ${pickup} to ${destination} on ${date}.`;
      }

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }

      const contactName = document.getElementById('contactName');
      if (contactName) {
        setTimeout(() => contactName.focus(), 800);
      }
    });
  }

  // 8. Stats Counters default values
  const statsNumbers = document.querySelectorAll('.stat-banner-num');
  statsNumbers.forEach(num => {
    num.textContent = num.getAttribute('data-val') + '+';
  });

  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});
