import { Request, Response } from "express";
import BookingJson from "../models/bookingJson";
import ExperienceJson from "../models/experienceJson";
import { Sequelize } from "sequelize";

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const { experienceId, participants, userId, dateReservation } = req.body;
    const experience = await ExperienceJson.findByPk(experienceId);
    if (!experience) {
      res.status(404).json({ error: "Expérience non trouvée" });
      return;
    }
    const experienceData = experience.get('data') as any;
    const remainingSeats = experienceData.remainingSeats || 0;
    if (participants > remainingSeats || participants <= 0) {
      res.status(400).json({ error: "Nombre de places insuffisant ou invalide" });
      return;
    }
    experienceData.remainingSeats -= participants;
    await experience.update({ data: experienceData });
    const bookingData = { experienceId, userId, participants, dateReservation: dateReservation || new Date().toISOString().split('T')[0] };
    const newBooking = await BookingJson.create({ data: bookingData });
    res.status(201).json(newBooking);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la création de la réservation", details: error });
  }
};

export const getAllBookings = async (_req: Request, res: Response): Promise<void> => {
  try {
    const bookings = await BookingJson.findAll();
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ error: "Erreur récupération", details: error });
  }
};

export const getBookingById = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await BookingJson.findByPk(req.params.id);
    if (!booking) {
      res.status(404).json({ message: "Réservation introuvable" });
      return;
    }
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ error: "Erreur récupération", details: error });
  }
};

export const updateBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await BookingJson.findByPk(req.params.id);
    if (!booking) {
      res.status(404).json({ message: "Réservation introuvable" });
      return;
    }
    await booking.update({ data: req.body });
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ error: "Erreur modification", details: error });
  }
};

export const deleteBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await BookingJson.findByPk(req.params.id);
    if (!booking) {
      res.status(404).json({ message: "Réservation introuvable" });
      return;
    }
    await booking.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Erreur suppression", details: error });
  }
};

export const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = await BookingJson.findByPk(id);
    if (!booking) {
      res.status(404).json({ error: "Réservation introuvable" });
      return;
    }
    const bookingData = booking.get() as any;
    const experienceId = bookingData.data.experienceId;
    const participants = bookingData.data.participants;
    const experience = await ExperienceJson.findByPk(experienceId);
    if (experience) {
      const experienceData = experience.get() as any;
      experienceData.remainingSeats = (experienceData.remainingSeats || 0) + participants;
      await experience.update({ data: experienceData });
    }
    await booking.destroy();
    res.status(200).json({ message: "Réservation annulée avec succès" });
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de l'annulation", details: error });
  }
};

export const getBookingsByUserId = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const results = await BookingJson.findAll({
      where: Sequelize.where(Sequelize.json('data.userId') as any, userId)
    });
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la récupération des réservations utilisateur", details: error });
  }
};