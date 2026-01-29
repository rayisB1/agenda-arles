import React, { useState, useEffect } from 'react';
import data from "./events-arles.json";
import './App.css';

function App() {
  const [clicked, setClicked] = useState(false);

  const handleButtonClick = () => {
    setClicked(true);
  };

  const handleResetClick = () => {
    setClicked(false);
  };


  return (
    <div className="app">
      <Header />

      <div className="container">
        <div className="topbar" role="navigation" aria-label="Choix de la vue">
          <div className="modeSwitch" role="group" aria-label="Basculer entre les vues">
            <button
              type="button"
              className={`btn ${!clicked ? 'btnPrimary' : 'btnGhost'}`}
              onClick={handleResetClick}
              aria-pressed={!clicked}
            >
              Vue mensuelle
            </button>
            <button
              type="button"
              className={`btn ${clicked ? 'btnPrimary' : 'btnGhost'}`}
              onClick={handleButtonClick}
              aria-pressed={clicked}
            >
              Vue planning
            </button>
          </div>
        </div>

        {clicked ? <Planning /> : <MonthGrid />}
      </div>
    </div>
  );
}

function Header(){
  return (
    <header className='header'>
      <div className="container headerInner">
        <h1 className="title">Agenda de la ville d'Arles</h1>
        <p className="subtitle">Trouvez rapidement les événements, par date ou par tags.</p>
      </div>
    </header>
  );
}

function Planning() {
  const [selectedDate, setSelectedDate] = useState("");
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);

  useEffect(() => {
    const allTags = [];
    data.events.forEach(event => {
      event.tags.forEach(tag => {
        if (!allTags.includes(tag.label)) {
          allTags.push(tag.label);
        }
      });
    });
    setTags(allTags);
  }, []);

  useEffect(() => {
    let events = data.events;
    if (selectedDate) {
      events = events.filter(event => event.firstDate >= selectedDate);
    }
    if (selectedTags.length > 0) {
      events = events.filter(event =>
        event.tags.some(tag => selectedTags.includes(tag.label))
      );
    }
    setFilteredEvents(events);

    setSelectedEventId(null);
  }, [selectedDate, selectedTags]);

  function handleDateChange(event) {
    const { value } = event.target;
    setSelectedDate(value);
  }

  function handleEventDetailsClick(eventId) {
    setSelectedEventId(prev => (prev === eventId ? null : eventId));
  }

  function handleTagChange(event) {
    const { value, checked } = event.target;
    if (checked) {
      setSelectedTags(prevSelectedTags => [...prevSelectedTags, value]);
    } else {
      setSelectedTags(prevSelectedTags =>
        prevSelectedTags.filter(tag => tag !== value)
      );
    }
  }

  return (
    <div className='planning'>
      <div className="grid2">
        <section className="card" aria-label="Filtres">
          <h2 className="cardTitle">Filtres</h2>

          <div className="field">
            <label className="label" htmlFor="date-input">À partir de la date</label>
            <input className="input" type="date" id="date-input" onChange={handleDateChange} value={selectedDate} />
            <p className="helper">{selectedDate ? `Date sélectionnée : ${selectedDate}` : 'Aucune date sélectionnée.'}</p>
          </div>

          <div className="field">
            <div className="labelRow">
              <span className="label">Tags</span>
              {selectedTags.length > 0 && (
                <button type="button" className="btn btnSmall btnGhost" onClick={() => setSelectedTags([])}>
                  Réinitialiser
                </button>
              )}
            </div>

            <ul className="tagList" aria-label="Liste des tags">
              {tags.map(tag => (
                <li className="tagItem" key={tag}>
                  <label className="checkbox">
                    <input type="checkbox" value={tag} onChange={handleTagChange} checked={selectedTags.includes(tag)} />
                    <span>{tag}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card" aria-label="Résultats">
          <div className="cardHeader">
            <h2 className="cardTitle">Événements</h2>
            <span className="badge" aria-label="Nombre d'événements">
              {filteredEvents.length}
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="empty">
              <p className="emptyTitle">Aucun résultat</p>
              <p className="emptyText">Essayez d'enlever un tag ou de choisir une date plus tôt.</p>
            </div>
          ) : (
            <ul className="eventList">
              {filteredEvents.map((event) => (
                <li key={event.uid}>
                  <div className="eventRow">
                    <div className="eventMain">
                      <div className="eventTitle">{event.title.fr}</div>
                      <div className="eventMeta">Début : {event.firstDate}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btnSmall btnPrimary"
                      onClick={() => handleEventDetailsClick(String(event.uid))}
                      aria-expanded={selectedEventId != null && String(selectedEventId) === String(event.uid)}
                    >
                      {selectedEventId != null && String(selectedEventId) === String(event.uid) ? 'Masquer' : 'Détails'}
                    </button>
                  </div>

                  {selectedEventId != null && String(selectedEventId) === String(event.uid) && (
                    <div className="inlineDetails" aria-label="Détails de l'événement">
                      <DetailsCard ev={event} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}



function formatDate(date) {
  const year = date.getFullYear();
  const month = ("0" + (date.getMonth() + 1)).slice(-2); 
  const day = ("0" + date.getDate()).slice(-2); 
  return `${year}-${month}-${day}`;
}

function DetailsCard({ ev }){
  if (!ev) return null;

  return (
    <div className='Details'>
      <div className="detailsGrid">
        <div>
          <h4 className="detailsPlace">{ev.location?.name}</h4>
          <p><b>Début :</b> {ev.firstDate}</p>
          <p><b>Fin :</b> {ev.lastDate}</p>
          <p><b>Lieu :</b> {ev.address} — {ev.city}</p>
        </div>
        {ev.image && (
          <img className="detailsImg" src={ev.image} alt={`Illustration de ${ev.title?.fr ?? "l'événement"}`} />
        )}
      </div>
      <p className="detailsDesc"><b>Description :</b> {ev.longDescription?.fr}</p>
    </div>
  );
}



function MonthGrid() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventsByDate, setEventsByDate] = useState({});
  const [openEventId, setOpenEventId] = useState(null);


  const previousMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    setCurrentMonth(newMonth);
  }

  const nextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    setCurrentMonth(newMonth);
  }

  const previousYear = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setFullYear(newMonth.getFullYear() - 1);
    setCurrentMonth(newMonth);
  }
  
  const nextYear = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setFullYear(newMonth.getFullYear() + 1);
    setCurrentMonth(newMonth);
  }
  

  /*const groupEventsByDate = () => {
    const events = {};
    data.events.forEach(event => {
      const date = event.firstDate;
      if (events[date]) {
        events[date].push(event);
      } else {
        events[date] = [event];
      }
    });
    setEventsByDate(events);
  }
  */


  const groupEventsByDate = () => {
    const events = {};
    data.events.forEach(event => {
      const startDate = new Date(event.firstDate); // Convertir la date de début de l'événement en objet Date
      const endDate = new Date(event.lastDate); // Convertir la date de fin de l'événement en objet Date
      const dateDiff = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)); // Calculer le nombre de jours entre la date de début et la date de fin
      for (let i = 0; i <= dateDiff; i++) { // Parcourir toutes les dates entre la date de début et la date de fin
        const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10); // Ajouter le nombre de jours à la date de début pour obtenir la date actuelle, et la formater comme une chaîne de caractères au format 'YYYY-MM-DD'
        if (events[date]) {
          events[date].push(event);
        } else {
          events[date] = [event];
        }
      }
    });
    setEventsByDate(events);
  };
  

  useEffect(() => {
    groupEventsByDate();
  }, []);
  

  const daysOfWeek = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  const daysOfMonth = [];
  const numDaysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  let day = 1;

  // Construire uniquement le nombre de semaines nécessaires (4 à 6)
  while (true) {
    const week = [];
    for (let j = 0; j < 7; j++) {
      const isFirstWeek = daysOfMonth.length === 0;
      if ((isFirstWeek && j < firstDayOfWeek) || day > numDaysInMonth) {
        week.push(null);
      } else {
        week.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
        day++;
      }
    }
    daysOfMonth.push(week);

    // Stop: si on a déjà dépassé le dernier jour et qu'on vient de compléter une semaine
    if (day > numDaysInMonth) break;
  }

  // Sécurité: supprimer les semaines entièrement vides (peut arriver selon le calcul)
  while (daysOfMonth.length > 0 && daysOfMonth[daysOfMonth.length - 1].every(d => d === null)) {
    daysOfMonth.pop();
  }

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const currentMonthName = monthNames[currentMonth.getMonth()];
  const currentYear = currentMonth.getFullYear();

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setOpenEventId(null);
  }

  return (
    <div className="calendar">
      <div className="calendarHeader">
        <h2 className='mois_annee'>{currentMonthName} {currentYear}</h2>

        <div className="calendarNav" role="group" aria-label="Navigation calendrier">
          <button type="button" className="btn btnSmall btnGhost" onClick={previousYear}>Année -1</button>
          <button type="button" className="btn btnSmall btnGhost" onClick={previousMonth}>Mois -1</button>
          <button type="button" className="btn btnSmall btnGhost" onClick={nextMonth}>Mois +1</button>
          <button type="button" className="btn btnSmall btnGhost" onClick={nextYear}>Année +1</button>
        </div>
      </div>

      <div className="card">
      <table className='CAL' aria-label="Calendrier mensuel">
        <thead>
          <tr>
            {daysOfWeek.map((day) => (
              <th key={day}>{day}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {daysOfMonth.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => (
                <td
                  key={`${i}-${j}`}
                  className={date ? 'dayCell' : 'dayCell isEmpty'}
                  onClick={() => date && handleDateClick(date)}
                  role={date ? 'button' : undefined}
                  tabIndex={date ? 0 : -1}
                  onKeyDown={(e) => {
                    if (!date) return;
                    if (e.key === 'Enter' || e.key === ' ') handleDateClick(date);
                  }}
                  aria-label={date ? `Jour ${date.getDate()}` : 'Case vide'}
                >
                  {date && (
                    <div className="dayCellInner">
                      <div className="dayNumber">{date.getDate()}</div>
                      {eventsByDate[formatDate(date)] && (
                        <div className="pill" aria-label="Nombre d'événements">
                          {eventsByDate[formatDate(date)].length}
                        </div>
                      )}
                    </div>
                  )}
                </td>
              ))}

            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {selectedDate && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Événements du jour">
          <div className="modal-content">
            <div className="modalTop">
              <p className="modalTitle">Événements du {selectedDate.toLocaleDateString()}</p>
              <button type="button" className="btn btnSmall btnGhost" onClick={() => setSelectedDate(null)} aria-label="Fermer la fenêtre">
                Fermer
              </button>
            </div>
            {data.events.map(event => {
            const startDate = new Date(event.firstDate); // Convertir la date de début de l'événement en objet Date
            const endDate = new Date(event.lastDate); // Convertir la date de fin de l'événement en objet Date
            const dateDiff = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)); // Calculer le nombre de jours entre la date de début et la date de fin
            const dates = []; // Initialiser un tableau pour stocker toutes les dates entre la date de début et la date de fin
            for (let i = 0; i <= dateDiff; i++) { // Parcourir toutes les dates entre la date de début et la date de fin
              const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10); // Ajouter le nombre de jours à la date de début pour obtenir la date actuelle, et la formater comme une chaîne de caractères au format 'YYYY-MM-DD'
              dates.push(date); // Ajouter la date au tableau de dates
            }
            if (dates.includes(formatDate(selectedDate))) { // Vérifier si la date sélectionnée se trouve dans le tableau de dates de l'événement
              return (
                <div className="eventCard" key={event.uid}>
                  <div className="eventCardHeader">
                    <h3 className="eventCardTitle">{event.title.fr}</h3>
                    <button
                      type="button"
                      className="btn btnSmall btnPrimary"
                      onClick={() => setOpenEventId(prev => (prev === event.uid ? null : event.uid))}
                      aria-expanded={openEventId === event.uid}
                    >
                      {openEventId === event.uid ? 'Masquer' : 'Détails'}
                    </button>
                  </div>
                  {openEventId === event.uid && <DetailsCard ev={event} />}
                </div>
              );
            } else {
              return null;
            }
          })}

          </div>
        </div>
      )}
    </div>
  );
}

export default App;











