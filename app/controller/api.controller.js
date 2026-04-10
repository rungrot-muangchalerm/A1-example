module.exports = {
  health: async (req, res) => {
    try {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดสถานะระบบไม่สำเร็จ' });
      return;
    }
  },
};
